%% BUILD_AND_RUN_SIMULINK.M
% Programmatically builds, styles, verifies, simulates, and exports a clean
% Simulink model ('optical_link_100Mbps_850nm.slx') for the 100 Mbps, 1 km,
% 850 nm VCSEL-based Optical Fiber Communication System (Design B).
%
% Tested on MATLAB R2021a / Simulink 10.3.

clear; clc; close all;

script_dir = fileparts(mfilename('fullpath'));
fig_dir    = fullfile(script_dir, 'figures');
res_dir    = fullfile(script_dir, 'results');
if ~exist(fig_dir, 'dir'), mkdir(fig_dir); end
if ~exist(res_dir, 'dir'), mkdir(res_dir); end

params = link_parameters();
d      = params.vcsel;

modelName = 'optical_link_100Mbps_850nm';
slxPath   = fullfile(script_dir, [modelName '.slx']);

% Close and remove existing model if loaded
if bdIsLoaded(modelName)
    close_system(modelName, 0);
end
if exist(slxPath, 'file')
    delete(slxPath);
end

fprintf('Building Simulink model (headless): %s ...\n', modelName);
load_system(new_system(modelName));

%% Simulation Timing Parameters
Rb   = params.sys.Rb;            % 100 Mbps
Tb   = params.sys.Tb;            % 10 ns
sps  = 32;                       % 32 samples/bit (resolves fast VCSEL/fiber poles)
Ts   = Tb / sps;                 % 0.3125 ns step (fs = 3.2 GHz)
Nbit = 2048;                     % 2048 bits -> 20.48 us
Tstop = Nbit * Tb;

% Solver configuration: A-stable implicit fixed-step solver (ode14x) handles
% stiff multi-timescale poles (78 ps VCSEL/fiber + 75 MHz Bessel LPF) accurately!
set_param(modelName, ...
    'SolverType', 'Fixed-step', ...
    'Solver',     'ode14x', ...
    'FixedStep',  num2str(Ts, '%.12g'), ...
    'StopTime',   num2str(Tstop, '%.12g'), ...
    'SignalLogging', 'off');

%% Push Model Workspace Parameters (so .slx is self-contained & editable!)
ER   = d.ER_lin;
Pt0  = 2 * d.Pt_avg_W / (ER + 1);
Pt1  = ER * Pt0;
tau_tx   = 1 / (2 * pi * d.BW_tx_Hz);

% Fiber loss & dispersion
loss_lin_op = 10^(-params.channel.L_total_dB / 10);
tr_mod   = 0.44 / (d.fiber_BW_MHz_km * 1e6 / params.sys.L_km);
tr_chrom = abs(params.fiber.D_ps_nm_km) * 1e-12 * d.dlambda_nm * params.sys.L_km;
tr_fib   = hypot(tr_mod, tr_chrom);
fc_fib   = 0.35 / tr_fib;
% 2-pole filter with -3 dB at fc_fib: tau_f = sqrt(sqrt(2)-1)/(2*pi*fc_fib)
tau_fib  = sqrt(sqrt(2) - 1) / (2 * pi * fc_fib);

% PIN & TIA
R_pd     = params.pd.R_AW;
Id_pd    = params.pd.Id_25C;
tau_pd   = 1 / (2 * pi * params.pd.BW_Hz);
Rf_tia   = d.tia_mode.Rf;
tau_tia  = 1 / (2 * pi * d.tia_mode.BW_Hz);
V_sat    = params.tia.V_swing_max;

% 4th-order Bessel analog transfer function scaled to f_3dB = 75 MHz
w_3dB_norm = 2.113917675;
s0 = (2 * pi * params.sys.B_lpf_3dB) / w_3dB_norm;
bess_num = 105 * s0^4;
bess_den = [1, 10*s0, 45*s0^2, 105*s0^3, 105*s0^4];

% One-sided to two-sided noise PSD (Band-Limited White Noise uses two-sided PSD = S_one_sided / 2)
% Note: Simulink BLWN variance per sample = Cov / Ts = (S_one_sided/2) * fs = S_one_sided * (fs/2)
q  = params.const.q;
kB = params.const.kB;
T0 = params.const.T0;
S_ckt_one_sided = (4*kB*T0 / Rf_tia) + params.tia.S_i_amp_A2_Hz + (2*q*Id_pd) + ...
                  (params.rx_post.i_amb_rms^2 / params.sys.B_lpf_3dB);
Cov_ckt  = S_ckt_one_sided / 2;   % Two-sided PSD [A^2/Hz]
Cov_unit = 0.5;                   % Unit one-sided PSD (two-sided = 0.5) for shot/RIN scaling

% Store tunable variables in Model Workspace
hws = get_param(modelName, 'ModelWorkspace');
assignin(hws, 'Tb', Tb);
assignin(hws, 'Ts', Ts);
assignin(hws, 'Pt0', Pt0);
assignin(hws, 'Pt1', Pt1);
assignin(hws, 'tau_tx', tau_tx);
assignin(hws, 'loss_lin', loss_lin_op);
assignin(hws, 'tau_fib', tau_fib);
assignin(hws, 'R_pd', R_pd);
assignin(hws, 'Id_pd', Id_pd);
assignin(hws, 'tau_pd', tau_pd);
assignin(hws, 'Rf_tia', Rf_tia);
assignin(hws, 'tau_tia', tau_tia);
assignin(hws, 'V_sat', V_sat);
assignin(hws, 'bess_num', bess_num);
assignin(hws, 'bess_den', bess_den);
assignin(hws, 'q_e', q);
assignin(hws, 'RIN_lin', d.RIN_lin);
assignin(hws, 'Cov_ckt', Cov_ckt);
assignin(hws, 'Cov_unit', Cov_unit);
assignin(hws, 'V_th_nom', 0.5 * R_pd * (Pt1 + Pt0) * loss_lin_op * Rf_tia);

%% ==================== TOP-LEVEL BLOCKS ====================
% Color coding for clean architecture diagram
colTx  = '[0.86, 0.92, 0.99]';
colCh  = '[0.85, 0.97, 0.93]';
colRx  = '[0.99, 0.90, 0.87]';
colLog = '[0.95, 0.95, 0.95]';

% 1. PRBS NRZ Data Source Subsystem
sub_src = [modelName '/PRBS_100Mbps_NRZ'];
add_block('simulink/Ports & Subsystems/Subsystem', sub_src, 'Position', [30 130 165 210], 'BackgroundColor', colTx, 'ContentPreviewEnabled', 'off');
delete_line(sub_src, 'In1/1', 'Out1/1');
delete_block([sub_src '/In1']);
set_param([sub_src '/Out1'], 'Name', 'NRZ_Bits', 'Position', [340 68 370 82]);
add_block('simulink/Sources/Uniform Random Number', [sub_src '/PRBS_RNG'], ...
    'Position', [40 60 75 90], 'Minimum', '0', 'Maximum', '1', 'Seed', '42', 'SampleTime', 'Tb');
add_block('simulink/Logic and Bit Operations/Compare To Constant', [sub_src '/Bit_Slicer'], ...
    'Position', [130 60 185 90], 'relop', '>=', 'const', '0.5');
add_block('simulink/Signal Attributes/Data Type Conversion', [sub_src '/To_Double'], ...
    'Position', [235 60 295 90], 'OutDataTypeStr', 'double');
add_line(sub_src, 'PRBS_RNG/1', 'Bit_Slicer/1');
add_line(sub_src, 'Bit_Slicer/1', 'To_Double/1');
add_line(sub_src, 'To_Double/1', 'NRZ_Bits/1');

% 2. Optical Transmitter Subsystem (SY88922V Driver + OPV314YAT 850 nm VCSEL)
sub_tx = [modelName '/VCSEL_Tx_OPV314YAT'];
add_block('simulink/Ports & Subsystems/Subsystem', sub_tx, 'Position', [220 130 370 210], 'BackgroundColor', colTx, 'ContentPreviewEnabled', 'off');
delete_line(sub_tx, 'In1/1', 'Out1/1');
set_param([sub_tx '/In1'],  'Name', 'NRZ_In',  'Position', [30 68 60 82]);
set_param([sub_tx '/Out1'], 'Name', 'P_tx_W',  'Position', [450 68 480 82]);
add_block('simulink/Math Operations/Gain', [sub_tx '/Mod_Swing'], ...
    'Position', [110 58 175 92], 'Gain', 'Pt1 - Pt0');
add_block('simulink/Sources/Constant', [sub_tx '/Space_Power_P0'], ...
    'Position', [115 125 165 155], 'Value', 'Pt0');
add_block('simulink/Math Operations/Add', [sub_tx '/Sum_ER'], ...
    'Position', [225 65 255 100]);
add_block('simulink/Continuous/Transfer Fcn', [sub_tx '/VCSEL_Driver_BW'], ...
    'Position', [305 58 405 92], 'Numerator', '[1]', 'Denominator', '[tau_tx 1]');
add_line(sub_tx, 'NRZ_In/1', 'Mod_Swing/1');
add_line(sub_tx, 'Mod_Swing/1', 'Sum_ER/1');
add_line(sub_tx, 'Space_Power_P0/1', 'Sum_ER/2');
add_line(sub_tx, 'Sum_ER/1', 'VCSEL_Driver_BW/1');
add_line(sub_tx, 'VCSEL_Driver_BW/1', 'P_tx_W/1');

% 3. Optical Fiber Channel Subsystem (1 km Corning OM3 MMF + ST Connectors + Splices)
sub_ch = [modelName '/OM3_Fiber_Channel_1km'];
add_block('simulink/Ports & Subsystems/Subsystem', sub_ch, 'Position', [425 130 580 210], 'BackgroundColor', colCh, 'ContentPreviewEnabled', 'off');
delete_line(sub_ch, 'In1/1', 'Out1/1');
set_param([sub_ch '/In1'],  'Name', 'P_tx_W', 'Position', [30 68 60 82]);
set_param([sub_ch '/Out1'], 'Name', 'P_rx_W', 'Position', [380 68 410 82]);
add_block('simulink/Math Operations/Gain', [sub_ch '/Total_Loss_5p6dB'], ...
    'Position', [115 58 180 92], 'Gain', 'loss_lin');
add_block('simulink/Continuous/Transfer Fcn', [sub_ch '/MMF_Dispersion_Filter'], ...
    'Position', [230 58 340 92], 'Numerator', '[1]', 'Denominator', '[tau_fib^2 2*tau_fib 1]');
add_line(sub_ch, 'P_tx_W/1', 'Total_Loss_5p6dB/1');
add_line(sub_ch, 'Total_Loss_5p6dB/1', 'MMF_Dispersion_Filter/1');
add_line(sub_ch, 'MMF_Dispersion_Filter/1', 'P_rx_W/1');

% 4. PIN Photodiode + Noise Injection Subsystem (OPF432 + Shot/Thermal/TIA/Dark/RIN)
sub_pd = [modelName '/PIN_OPF432_and_Noise'];
add_block('simulink/Ports & Subsystems/Subsystem', sub_pd, 'Position', [635 130 790 210], 'BackgroundColor', colRx, 'ContentPreviewEnabled', 'off');
delete_line(sub_pd, 'In1/1', 'Out1/1');
set_param([sub_pd '/In1'],  'Name', 'P_rx_W',    'Position', [25 68 55 82]);
set_param([sub_pd '/Out1'], 'Name', 'I_rx_tot',  'Position', [540 93 570 107]);

add_block('simulink/Math Operations/Gain', [sub_pd '/Responsivity_R'], ...
    'Position', [95 58 150 92], 'Gain', 'R_pd');
add_block('simulink/Continuous/Transfer Fcn', [sub_pd '/PIN_BW_175MHz'], ...
    'Position', [190 58 280 92], 'Numerator', '[1]', 'Denominator', '[tau_pd 1]');
add_block('simulink/Sources/Constant', [sub_pd '/Dark_Current_Id'], ...
    'Position', [200 125 260 155], 'Value', 'Id_pd');

% Signal-dependent shot noise branch: sqrt(2*q*max(Ip,0)) * unit_noise
add_block('simulink/Discontinuities/Saturation', [sub_pd '/NonNeg_Ip'], ...
    'Position', [290 190 325 220], 'UpperLimit', 'inf', 'LowerLimit', '0');
add_block('simulink/Math Operations/Gain', [sub_pd '/Two_q'], ...
    'Position', [345 190 385 220], 'Gain', '2*q_e');
add_block('simulink/Math Operations/Sqrt', [sub_pd '/Sqrt_Shot'], ...
    'Position', [405 190 435 220]);
add_block('simulink/Sources/Band-Limited White Noise', [sub_pd '/Unit_Shot_Noise'], ...
    'Position', [345 250 385 280], 'Cov', 'Cov_unit', 'Ts', 'Ts', 'seed', '101');
add_block('simulink/Math Operations/Product', [sub_pd '/Shot_Noise_Current'], ...
    'Position', [455 205 485 245]);

% Thermal + TIA Amplifier + Dark + Ambient noise branch
add_block('simulink/Sources/Band-Limited White Noise', [sub_pd '/Thermal_TIA_Noise'], ...
    'Position', [345 310 385 340], 'Cov', 'Cov_ckt', 'Ts', 'Ts', 'seed', '202');

% RIN noise branch: sqrt(RIN) * Ip * unit_noise
add_block('simulink/Math Operations/Gain', [sub_pd '/Sqrt_RIN'], ...
    'Position', [345 370 390 400], 'Gain', 'sqrt(RIN_lin)');
add_block('simulink/Sources/Band-Limited White Noise', [sub_pd '/Unit_RIN_Noise'], ...
    'Position', [345 420 385 450], 'Cov', 'Cov_unit', 'Ts', 'Ts', 'seed', '303');
add_block('simulink/Math Operations/Product', [sub_pd '/RIN_Noise_Current'], ...
    'Position', [455 380 485 420]);

add_block('simulink/Math Operations/Add', [sub_pd '/Sum_Total_Current'], ...
    'Position', [500 70 525 140], 'Inputs', '+++++');

add_line(sub_pd, 'P_rx_W/1',           'Responsivity_R/1');
add_line(sub_pd, 'Responsivity_R/1',   'PIN_BW_175MHz/1');
add_line(sub_pd, 'PIN_BW_175MHz/1',    'Sum_Total_Current/1');
add_line(sub_pd, 'Dark_Current_Id/1',  'Sum_Total_Current/2');
add_line(sub_pd, 'PIN_BW_175MHz/1',    'NonNeg_Ip/1');
add_line(sub_pd, 'NonNeg_Ip/1',        'Two_q/1');
add_line(sub_pd, 'Two_q/1',            'Sqrt_Shot/1');
add_line(sub_pd, 'Sqrt_Shot/1',        'Shot_Noise_Current/1');
add_line(sub_pd, 'Unit_Shot_Noise/1',  'Shot_Noise_Current/2');
add_line(sub_pd, 'Shot_Noise_Current/1','Sum_Total_Current/3');
add_line(sub_pd, 'Thermal_TIA_Noise/1','Sum_Total_Current/4');
add_line(sub_pd, 'NonNeg_Ip/1',        'Sqrt_RIN/1');
add_line(sub_pd, 'Sqrt_RIN/1',         'RIN_Noise_Current/1');
add_line(sub_pd, 'Unit_RIN_Noise/1',   'RIN_Noise_Current/2');
add_line(sub_pd, 'RIN_Noise_Current/1','Sum_Total_Current/5');
add_line(sub_pd, 'Sum_Total_Current/1','I_rx_tot/1');

% 5. TIA (OPA857, 5 kOhm) + 4th-Order Bessel LPF (75 MHz) Subsystem
sub_tia = [modelName '/TIA_OPA857_and_BesselLPF'];
add_block('simulink/Ports & Subsystems/Subsystem', sub_tia, 'Position', [845 130 1005 210], 'BackgroundColor', colRx, 'ContentPreviewEnabled', 'off');
delete_line(sub_tia, 'In1/1', 'Out1/1');
set_param([sub_tia '/In1'],  'Name', 'I_rx_tot',   'Position', [25 68 55 82]);
set_param([sub_tia '/Out1'], 'Name', 'V_filt_Out', 'Position', [520 68 550 82]);

add_block('simulink/Math Operations/Gain', [sub_tia '/Rf_5kOhm'], ...
    'Position', [95 58 150 92], 'Gain', 'Rf_tia');
add_block('simulink/Continuous/Transfer Fcn', [sub_tia '/TIA_BW_125MHz'], ...
    'Position', [185 58 275 92], 'Numerator', '[1]', 'Denominator', '[tau_tia 1]');
add_block('simulink/Discontinuities/Saturation', [sub_tia '/OPA857_Swing_Limit'], ...
    'Position', [305 58 345 92], 'UpperLimit', 'V_sat', 'LowerLimit', '-V_sat');
add_block('simulink/Continuous/Transfer Fcn', [sub_tia '/Bessel4_LPF_75MHz'], ...
    'Position', [380 58 485 92], 'Numerator', 'bess_num', 'Denominator', 'bess_den');

add_line(sub_tia, 'I_rx_tot/1',         'Rf_5kOhm/1');
add_line(sub_tia, 'Rf_5kOhm/1',         'TIA_BW_125MHz/1');
add_line(sub_tia, 'TIA_BW_125MHz/1',    'OPA857_Swing_Limit/1');
add_line(sub_tia, 'OPA857_Swing_Limit/1','Bessel4_LPF_75MHz/1');
add_line(sub_tia, 'Bessel4_LPF_75MHz/1','V_filt_Out/1');

% 6. Decision Circuit (MAX3969 + TLV3501 Comparator)
sub_dec = [modelName '/Decision_Comparator'];
add_block('simulink/Ports & Subsystems/Subsystem', sub_dec, 'Position', [1060 130 1195 210], 'BackgroundColor', colRx, 'ContentPreviewEnabled', 'off');
delete_line(sub_dec, 'In1/1', 'Out1/1');
set_param([sub_dec '/In1'],  'Name', 'V_filt',   'Position', [30 68 60 82]);
set_param([sub_dec '/Out1'], 'Name', 'Rx_Bits',  'Position', [330 68 360 82]);
add_block('simulink/Sources/Constant', [sub_dec '/V_Threshold'], ...
    'Position', [90 120 155 150], 'Value', 'V_th_nom');
add_block('simulink/Logic and Bit Operations/Relational Operator', [sub_dec '/TLV3501_Comp'], ...
    'Position', [195 65 230 100], 'Operator', '>');
add_block('simulink/Signal Attributes/Data Type Conversion', [sub_dec '/Out_Double'], ...
    'Position', [255 65 305 100], 'OutDataTypeStr', 'double');
add_line(sub_dec, 'V_filt/1',      'TLV3501_Comp/1');
add_line(sub_dec, 'V_Threshold/1', 'TLV3501_Comp/2');
add_line(sub_dec, 'TLV3501_Comp/1','Out_Double/1');
add_line(sub_dec, 'Out_Double/1',  'Rx_Bits/1');

% 7. Scopes & Workspace Loggers (Cleanly Positioned Below Main Signal Path)
add_block('simulink/Sinks/To Workspace', [modelName '/Log_Tx_Bits'], ...
    'Position', [185 280 265 310], 'VariableName', 'slx_tx_bits', 'SaveFormat', 'Timeseries', 'BackgroundColor', colLog);
add_block('simulink/Sinks/To Workspace', [modelName '/Log_P_tx'], ...
    'Position', [385 280 465 310], 'VariableName', 'slx_P_tx', 'SaveFormat', 'Timeseries', 'BackgroundColor', colLog);
add_block('simulink/Sinks/To Workspace', [modelName '/Log_P_rx'], ...
    'Position', [590 280 670 310], 'VariableName', 'slx_P_rx', 'SaveFormat', 'Timeseries', 'BackgroundColor', colLog);
add_block('simulink/Sinks/To Workspace', [modelName '/Log_V_filt'], ...
    'Position', [1015 280 1095 310], 'VariableName', 'slx_V_filt', 'SaveFormat', 'Timeseries', 'BackgroundColor', colLog);
add_block('simulink/Sinks/To Workspace', [modelName '/Log_Rx_Bits'], ...
    'Position', [1220 155 1300 185], 'VariableName', 'slx_rx_bits', 'SaveFormat', 'Timeseries', 'BackgroundColor', colLog);

add_block('simulink/Sinks/Scope', [modelName '/System_Waveforms_Scope'], ...
    'Position', [1235 270 1285 320], 'NumInputPorts', '3', 'BackgroundColor', colLog);

% Top-level signal routing
add_line(modelName, 'PRBS_100Mbps_NRZ/1',      'VCSEL_Tx_OPV314YAT/1',     'autorouting', 'smart');
add_line(modelName, 'VCSEL_Tx_OPV314YAT/1',    'OM3_Fiber_Channel_1km/1',  'autorouting', 'smart');
add_line(modelName, 'OM3_Fiber_Channel_1km/1', 'PIN_OPF432_and_Noise/1',   'autorouting', 'smart');
add_line(modelName, 'PIN_OPF432_and_Noise/1',  'TIA_OPA857_and_BesselLPF/1','autorouting', 'smart');
add_line(modelName, 'TIA_OPA857_and_BesselLPF/1','Decision_Comparator/1',  'autorouting', 'smart');
add_line(modelName, 'Decision_Comparator/1',   'Log_Rx_Bits/1',            'autorouting', 'smart');

% Logging branches
add_line(modelName, 'PRBS_100Mbps_NRZ/1',      'Log_Tx_Bits/1',            'autorouting', 'smart');
add_line(modelName, 'VCSEL_Tx_OPV314YAT/1',    'Log_P_tx/1',               'autorouting', 'smart');
add_line(modelName, 'OM3_Fiber_Channel_1km/1', 'Log_P_rx/1',               'autorouting', 'smart');
add_line(modelName, 'TIA_OPA857_and_BesselLPF/1','Log_V_filt/1',           'autorouting', 'smart');

add_line(modelName, 'PRBS_100Mbps_NRZ/1',      'System_Waveforms_Scope/1', 'autorouting', 'smart');
add_line(modelName, 'TIA_OPA857_and_BesselLPF/1','System_Waveforms_Scope/2','autorouting', 'smart');
add_line(modelName, 'Decision_Comparator/1',   'System_Waveforms_Scope/3', 'autorouting', 'smart');

% Title Annotation on canvas (centered)
try
    ann = Simulink.Annotation([modelName '/100 Mbps, 1 km, 850 nm VCSEL Optical Fiber Communication Link (Design B - Zagazig Univ.)']);
    ann.Position = [260, 42];
    ann.FontSize = 14;
    ann.FontWeight = 'bold';
catch
    % Optional visual title note
end

% Save Simulink model first, then export block diagram image
save_system(modelName, slxPath);
fprintf('Saved Simulink model to: %s\n', slxPath);

try
    set_param(modelName, 'PaperOrientation', 'landscape');
    set_param(modelName, 'PaperPositionMode', 'auto');
    print(['-s' modelName], '-dpng', '-r300', fullfile(fig_dir, 'fig10_simulink_model_diagram.png'));
    print(['-s' sub_pd], '-dpng', '-r300', fullfile(fig_dir, 'fig10b_simulink_pin_noise_sub.png'));
    fprintf('Exported Simulink top-level and PIN+Noise subsystem diagrams.\n');
catch ME_prt
    fprintf('Note: headless print -s skipped (%s).\n', ME_prt.message);
end

%% ==================== SIMULATE OPERATING POINT (-7.82 dBm) ====================
fprintf('Simulating Simulink model at Operating Point (Pr = -7.82 dBm)...\n');
simOut_op = sim(modelName, 'ReturnWorkspaceOutputs', 'on');
t_op     = simOut_op.slx_V_filt.Time;
tx_op    = interp1(simOut_op.slx_tx_bits.Time, double(simOut_op.slx_tx_bits.Data), t_op, 'previous', 'extrap');
Prx_op   = simOut_op.slx_P_rx.Data;
Vfilt_op = simOut_op.slx_V_filt.Data;

[Q_slx_op, ber_slx_op, err_slx_op, nbits_op, Vth_slx_op, idx_op] = ...
    evaluate_simulink_eye(t_op, tx_op, Vfilt_op, Tb, sps);
Pr_slx_op_dBm = 10 * log10(mean(Prx_op(200:end)) / 1e-3);
fprintf('  Simulink Op.Pt: Pr = %.2f dBm | Q_slx = %.2f | BER_slx = %.3e | Errors = %d/%d\n', ...
    Pr_slx_op_dBm, Q_slx_op, ber_slx_op, err_slx_op, nbits_op);

%% ==================== SIMULATE NEAR SENSITIVITY (-35.5 dBm) ====================
fprintf('Simulating Simulink model near Sensitivity (Pr = -35.5 dBm)...\n');
Pr_sens_W = 1e-3 * 10^(-35.5 / 10);
loss_sens = Pr_sens_W / d.Pt_avg_W;
assignin(hws, 'loss_lin', loss_sens);
assignin(hws, 'V_th_nom', 0.5 * R_pd * (Pt1 + Pt0) * loss_sens * Rf_tia);

simOut_sn = sim(modelName, 'ReturnWorkspaceOutputs', 'on');
t_sn      = simOut_sn.slx_V_filt.Time;
tx_sn     = interp1(simOut_sn.slx_tx_bits.Time, double(simOut_sn.slx_tx_bits.Data), t_sn, 'previous', 'extrap');
Prx_sn    = simOut_sn.slx_P_rx.Data;
Vfilt_sn  = simOut_sn.slx_V_filt.Data;

[Q_slx_sn, ber_slx_sn, err_slx_sn, nbits_sn, Vth_slx_sn, idx_sn] = ...
    evaluate_simulink_eye(t_sn, tx_sn, Vfilt_sn, Tb, sps);
Pr_slx_sn_dBm = 10 * log10(mean(Prx_sn(200:end)) / 1e-3);
fprintf('  Simulink Near-Sens: Pr = %.2f dBm | Q_slx = %.2f | BER_slx = %.3e | Errors = %d/%d\n', ...
    Pr_slx_sn_dBm, Q_slx_sn, ber_slx_sn, err_slx_sn, nbits_sn);

% Restore operating point parameters before final save of .slx
assignin(hws, 'loss_lin', loss_lin_op);
assignin(hws, 'V_th_nom', 0.5 * R_pd * (Pt1 + Pt0) * loss_lin_op * Rf_tia);
save_system(modelName, slxPath);
close_system(modelName, 0);

%% ==================== PLOT SIMULINK VERIFICATION FIGURE ====================
set(0, 'DefaultAxesFontName', 'Times New Roman');
set(0, 'DefaultTextFontName', 'Times New Roman');
set(0, 'DefaultAxesFontSize', 10.5);
C.navy = [0.07, 0.21, 0.42];
C.teal = [0.00, 0.50, 0.50];
C.red  = [0.78, 0.16, 0.16];

f11 = figure('Visible', 'off', 'Units', 'inches', 'Position', [0 0 10.6 7.4]);
tl11 = tiledlayout(2, 2, 'TileSpacing', 'compact', 'Padding', 'compact');

% Panel (a): Simulink Waveforms (20 bits)
win_i = (20*sps + 1) : (40*sps);
t_ns  = (t_op(win_i) - t_op(win_i(1))) * 1e9;
nexttile; hold on; grid on; box on;
yyaxis left;
stairs(t_ns, tx_op(win_i), 'Color', [0.55 0.55 0.55], 'LineWidth', 1.3);
ylim([-0.15 1.3]); ylabel('Tx NRZ Logic');
yyaxis right;
plot(t_ns, Vfilt_op(win_i)*1e3, 'Color', C.navy, 'LineWidth', 1.7);
yline(Vth_slx_op*1e3, '--', 'Color', C.red, 'LineWidth', 1.2);
ylabel('Simulink V_{filt} [mV]'); xlabel('Time [ns]');
title('(a) Simulink Tx NRZ & Filtered TIA Waveform (-7.82 dBm)', 'FontWeight', 'bold');

% Panel (b): Simulink Eye Diagram @ Operating Point
nexttile; hold on; grid on; box on;
draw_slx_eye(Vfilt_op, idx_op, sps, Vth_slx_op, C.navy);
title(sprintf('(b) Simulink Eye Diagram @ Op. Point (Q = %.1f)', Q_slx_op), 'FontWeight', 'bold');

% Panel (c): Simulink Eye Diagram @ Near Sensitivity (-35.5 dBm)
nexttile; hold on; grid on; box on;
draw_slx_eye(Vfilt_sn, idx_sn, sps, Vth_slx_sn, C.teal);
title(sprintf('(c) Simulink Eye Diagram @ %.1f dBm (Q = %.2f)', Pr_slx_sn_dBm, Q_slx_sn), 'FontWeight', 'bold');

% Panel (d): Cross-Verification Bar Comparison (Theory vs MATLAB vs Simulink)
fid_r = fopen(fullfile(res_dir, 'results_summary.json'), 'r');
matlab_res = jsondecode(fread(fid_r, '*char')');
fclose(fid_r);

nexttile; hold on; grid on; box on;
cats = categorical({'|P_r| [dBm]', 'Q (@ -35.5 dBm)', 'TIA Peak [0.1 V]'});
cats = reordercats(cats, {'|P_r| [dBm]', 'Q (@ -35.5 dBm)', 'TIA Peak [0.1 V]'});

Pr_s = 1e-3 * 10^(-35.5/10);
I1_s = R_pd * (2*ER/(ER+1)) * Pr_s;
I0_s = I1_s / ER;
Bn_val = matlab_res.Bn_rx_vcsel_MHz * 1e6;
v_ckt = S_ckt_one_sided * Bn_val;
s1_a = sqrt(2*q*I1_s*Bn_val + v_ckt + d.RIN_lin*I1_s^2*Bn_val);
s0_a = sqrt(2*q*I0_s*Bn_val + v_ckt + d.RIN_lin*I0_s^2*Bn_val);
Q_ana_sn = (I1_s - I0_s) / (s1_a + s0_a);

v_theory   = [abs(matlab_res.analytical.VCSEL.Pr_avg_dBm), Q_ana_sn, matlab_res.analytical.VCSEL.V1_tia * 10];
v_matlab   = [abs(matlab_res.time_domain.vcsel_op.Pr_dBm), matlab_res.time_domain.vcsel_sens.Q_emp, matlab_res.time_domain.vcsel_op.mu1_mV / 100];
v_simulink = [abs(Pr_slx_op_dBm), Q_slx_sn, max(Vfilt_op(200:end)) * 10];

bc = bar(cats, [v_theory; v_matlab; v_simulink]');
xtickangle(0);
bc(1).FaceColor = [0.40 0.45 0.50];
bc(2).FaceColor = C.navy;
bc(3).FaceColor = C.teal;
ylabel('Metric Value');
title('(d) Cross-Verification: Theory vs. MATLAB vs. Simulink', 'FontWeight', 'bold');
legend({'Analytical Theory', 'MATLAB Physics Engine', 'Simulink (.slx) Model'}, 'Location', 'northwest', 'FontSize', 8.5);
ylim([0 11.8]);

title(tl11, 'Simulink Continuous-Solver Verification (optical\_link\_100Mbps\_850nm.slx)', 'FontWeight', 'bold', 'FontSize', 12.5, 'FontName', 'Times New Roman');
exportgraphics(f11, fullfile(fig_dir, 'fig11_simulink_verification.png'), 'Resolution', 300);
close(f11);

%% Save Simulink JSON Summary
slx_sum = struct();
slx_sum.model_file = [modelName '.slx'];
slx_sum.solver = 'Fixed-step ode14x (Ts = 0.3125 ns, A-stable implicit)';
slx_sum.N_bits = Nbit;
slx_sum.op_Pr_dBm = Pr_slx_op_dBm;
slx_sum.op_Q = Q_slx_op;
slx_sum.op_BER = ber_slx_op;
slx_sum.op_errors = err_slx_op;
slx_sum.op_Vth_mV = Vth_slx_op * 1e3;
slx_sum.op_Vpeak_mV = max(Vfilt_op(200:end)) * 1e3;
slx_sum.sens_Pr_dBm = Pr_slx_sn_dBm;
slx_sum.sens_Q_slx = Q_slx_sn;
slx_sum.sens_Q_ana = Q_ana_sn;
slx_sum.sens_BER_slx = ber_slx_sn;
slx_sum.sens_errors = err_slx_sn;

fid = fopen(fullfile(res_dir, 'simulink_results.json'), 'w');
fwrite(fid, jsonencode(slx_sum), 'char');
fclose(fid);

fprintf('\nSIMULINK BUILD, SIMULATION, AND VERIFICATION COMPLETE!\n');

%% ==================== HELPER FUNCTIONS ====================
function [Q_emp, ber_emp, n_err, n_eval, Vth, best_idx] = evaluate_simulink_eye(t, tx_sig, V_filt, Tb, sps)
N_samp = numel(V_filt);
N_bits = floor(t(end) / Tb);
guard  = 15;
v_bits = (guard+1):(N_bits - guard);

% True transmitted bit at middle of each bit interval
tx_mid_idx = round((v_bits - 0.5) * sps) + 1;
tx_mid_idx = min(max(tx_mid_idx, 1), N_samp);
true_bits  = double(tx_sig(tx_mid_idx) > 0.5);

% Sweep sample delay across [0 .. 3*sps] to find maximum Q (compensates filter group delay)
best_Q = -Inf; best_idx = tx_mid_idx; Vth = mean(V_filt);
for d = 0:(3*sps)
    idx = tx_mid_idx + d;
    if max(idx) > N_samp, break; end
    s = V_filt(idx);
    s1 = s(true_bits == 1);
    s0 = s(true_bits == 0);
    if numel(s1) < 20 || numel(s0) < 20, continue; end
    Q_try = (mean(s1) - mean(s0)) / (std(s1) + std(s0));
    if Q_try > best_Q
        best_Q   = Q_try;
        best_idx = idx;
        Vth = (std(s0)*mean(s1) + std(s1)*mean(s0)) / (std(s1) + std(s0));
    end
end

s_best = V_filt(best_idx);
rx_b   = double(s_best > Vth);
n_err  = sum(rx_b ~= true_bits);
n_eval = numel(true_bits);
Q_emp  = best_Q;
ber_emp = 0.5 * erfc(Q_emp / sqrt(2));
end

function draw_slx_eye(V_filt, sample_idx, sps, Vth, col)
win = 2 * sps;
start_i = sample_idx(1) - round(sps/2);
n_tr = min(220, floor((numel(V_filt) - start_i - win) / sps));
t_ui = (0:win) / sps;
for k = 1:n_tr
    i0 = start_i + (k-1)*sps;
    plot(t_ui, V_filt(i0:i0+win)*1e3, 'Color', [col, 0.22], 'LineWidth', 0.9);
end
yline(Vth*1e3, '--', 'Color', [0.85 0.1 0.1], 'LineWidth', 1.2);
xline(0.5, ':', 'Color', [0.3 0.3 0.3]);
xline(1.5, ':', 'Color', [0.3 0.3 0.3]);
xlim([0 2]);
xlabel('Normalized Time [UI = 10 ns]');
ylabel('Simulink V_{filt} [mV]');
end
