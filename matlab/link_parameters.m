function params = link_parameters()
% LINK_PARAMETERS Verified datasheet parameters for the 100 Mbps, 1 km, 850 nm
% Optical Fiber Communication System (Design A: LED vs Design B: VCSEL).
%
% Course: Optoelectronics — Faculty of Engineering, Zagazig University
% All values are in SI units unless explicitly suffixed (e.g., _dBm, _dB, _nm).

%% Physical Constants (SI)
params.const.q   = 1.602176634e-19;   % Electron charge [C]
params.const.kB  = 1.380649e-23;      % Boltzmann constant [J/K]
params.const.h   = 6.62607015e-34;    % Planck constant [J*s]
params.const.c   = 2.99792458e8;      % Speed of light in vacuum [m/s]
params.const.T0  = 300.0;             % Nominal ambient temperature [K] (26.85 C)

%% Baseline System Requirements
params.sys.Rb           = 100e6;      % Bit rate [bps] (100 Mbps)
params.sys.Tb           = 1 / 100e6;  % Bit period [s] (10 ns)
params.sys.L_km         = 1.0;        % Transmission distance [km]
params.sys.lambda       = 850e-9;     % Operating wavelength [m]
params.sys.lambda_nm    = 850.0;      % Operating wavelength [nm]
params.sys.BER_target   = 1e-9;       % Target Bit Error Rate
params.sys.Q_target     = sqrt(2) * erfcinv(2 * 1e-9); % ~5.9978 (~6.0)
params.sys.B_req_NRZ    = 0.7 * params.sys.Rb;         % 70 MHz required NRZ BW
params.sys.tr_max_NRZ   = 0.7 * params.sys.Tb;         % 7.0 ns max system rise time
params.sys.T_min_C      = 0;          % Operating temp min [deg C]
params.sys.T_max_C      = 70;         % Operating temp max [deg C]
params.sys.B_lpf_3dB    = 75e6;       % 4th-order Bessel post-detection LPF 3dB BW [Hz]

%% Optical Fiber: Corning ClearCurve OM3 50/125 um Graded-Index MMF
params.fiber.name             = 'Corning ClearCurve OM3 (50/125 um MMF)';
params.fiber.core_um          = 50.0;        % Core diameter [um]
params.fiber.cladding_um      = 125.0;       % Cladding diameter [um]
params.fiber.NA               = 0.200;       % Numerical aperture
params.fiber.alpha_dB_km      = 2.30;        % Max cabled attenuation @ 850 nm [dB/km]
params.fiber.BW_OFL_MHz_km    = 1500.0;      % Overfilled launch modal BW [MHz*km] (LED)
params.fiber.BW_EMB_MHz_km    = 2000.0;      % Effective modal BW [MHz*km] (VCSEL)
params.fiber.lambda0_nm       = 1305.0;      % Zero-dispersion wavelength [nm]
params.fiber.S0_ps_nm2_km     = 0.101;       % Zero-dispersion slope [ps/(nm^2*km)]

% Sellmeier / ITU-T G.651 chromatic dispersion at 850 nm:
% D(lambda) = (S0 / 4) * (lambda - lambda0^4 / lambda^3)
lam = params.sys.lambda_nm;
lam0 = params.fiber.lambda0_nm;
params.fiber.D_ps_nm_km = (params.fiber.S0_ps_nm2_km / 4.0) * (lam - (lam0^4) / (lam^3));
% Result: approx -97.81 ps/(nm*km)

%% Passive Channel Losses (Connectors, Splices, Aging/Implementation Allowance)
params.channel.N_connectors         = 2;     % Tx ST + Rx ST mated connectors
params.channel.L_conn_each_dB       = 0.50;  % Conservative ST MMF insertion loss [dB]
params.channel.N_splices            = 2;     % Patch panel fusion splices
params.channel.L_splice_each_dB     = 0.15;  % Fusion splice loss [dB]
params.channel.L_aging_other_dB     = 2.00;  % Aging, temp drift, alignment allowance [dB]

params.channel.L_fiber_dB    = params.fiber.alpha_dB_km * params.sys.L_km;
params.channel.L_conn_dB     = params.channel.N_connectors * params.channel.L_conn_each_dB;
params.channel.L_splice_dB   = params.channel.N_splices * params.channel.L_splice_each_dB;
params.channel.L_total_dB    = params.channel.L_fiber_dB + params.channel.L_conn_dB + ...
                               params.channel.L_splice_dB + params.channel.L_aging_other_dB;

%% PIN Photodiode: TT Electronics / OPTEK OPF432 (ST Receptacle Si PIN)
params.pd.name          = 'TT Electronics OPF432 (ST Receptacle Si PIN)';
params.pd.R_AW          = 0.55;      % Typical responsivity @ 850 nm, 50/125 um [A/W]
params.pd.R_min_AW      = 0.45;      % Minimum responsivity @ 850 nm [A/W]
params.pd.Id_25C        = 0.1e-9;    % Typical dark current @ 25 C, VR=5V [A]
params.pd.Id_max_25C    = 5.0e-9;    % Max dark current @ 25 C, VR=5V [A]
params.pd.C_total       = 1.5e-12;   % Total junction capacitance @ VR=5V [F]
params.pd.tr_s          = 2.0e-9;    % 10%-90% rise time @ VR=5V [s]
params.pd.BW_Hz         = 0.35 / params.pd.tr_s; % 175 MHz equivalent 3-dB BW
params.pd.V_reverse     = 5.0;       % Reverse bias voltage [V]
params.pd.quantum_eff   = (params.pd.R_AW * params.const.h * params.const.c) / ...
                          (params.const.q * params.sys.lambda);

%% Receiver TIA: Texas Instruments OPA857 (Selectable 5 kOhm / 20 kOhm TIA)
params.tia.name            = 'Texas Instruments OPA857 (Wideband Selectable TIA)';
params.tia.Vcc             = 3.3;       % Single supply voltage [V]
params.tia.Iq              = 23.4e-3;   % Quiescent supply current [A]
params.tia.P_diss_W        = params.tia.Vcc * params.tia.Iq; % 77.22 mW
params.tia.V_swing_max     = 1.50;      % Conservative linear output swing [V]

% Mode 1: 5 kOhm transimpedance gain (Used for Design B - VCSEL to prevent overload)
params.tia.mode5k.Rf             = 5.0e3;       % Feedback resistance [Ohm]
params.tia.mode5k.BW_Hz          = 125e6;       % Closed-loop BW @ Cin=1.5 pF [Hz]
params.tia.mode5k.tr_s           = 0.35 / 125e6;% 2.80 ns
params.tia.mode5k.I_sat_A        = params.tia.V_swing_max / 5.0e3; % 300 uA
% Datasheet noise calibration:
% At 20 kOhm, total input-referred noise is 15 nA_rms over 135 MHz brickwall
% => total PSD S_i_tot_20k = (15e-9)^2 / 135e6 = 1.6667e-24 A^2/Hz.
% Thermal PSD of 20 kOhm @ 300 K is 4*kB*T/20e3 = 8.2839e-25 A^2/Hz.
% Excess active amplifier current+voltage*C noise PSD:
S_i_tot_20k = (15e-9)^2 / 135e6;
S_i_th_20k  = 4 * params.const.kB * params.const.T0 / 20.0e3;
S_i_amp     = S_i_tot_20k - S_i_th_20k; % ~8.3828e-25 A^2/Hz (0.916 pA/sqrt(Hz))
params.tia.S_i_amp_A2_Hz         = S_i_amp;
params.tia.i_n_amp_pA_rtHz       = sqrt(S_i_amp) * 1e12;

% Mode 2: 20 kOhm transimpedance gain (Used for Design A - LED high sensitivity)
params.tia.mode20k.Rf            = 20.0e3;      % Feedback resistance [Ohm]
params.tia.mode20k.BW_Hz         = 105e6;       % Closed-loop BW @ Cin=1.5 pF [Hz]
params.tia.mode20k.tr_s          = 0.35 / 105e6;% 3.33 ns
params.tia.mode20k.I_sat_A       = params.tia.V_swing_max / 20.0e3; % 75 uA

%% Limiting Amplifier & Decision Stage: ADI MAX3969 + TI TLV3501
params.rx_post.la_name    = 'Analog Devices MAX3969 (270 Mbps Limiting Amplifier)';
params.rx_post.la_tr_s    = 0.60e-9;     % Edge transition time [s]
params.rx_post.la_BW_Hz   = 0.35 / 0.60e-9; % ~583 MHz
params.rx_post.la_Vcc     = 3.3;         % Supply [V]
params.rx_post.la_Iq      = 28e-3;       % Typical current [A]
params.rx_post.comp_name  = 'Texas Instruments TLV3501 (4.5 ns Comparator)';
params.rx_post.i_amb_rms  = 0.5e-9;      % Shielded ambient/EMI noise floor [A_rms]

%% DESIGN B (PRIMARY): 850 nm VCSEL Laser Diode — TT Electronics OPV314YAT
params.vcsel.label          = 'Design B: VCSEL (OPV314YAT)';
params.vcsel.part           = 'TT Electronics OPV314YAT (850 nm ST VCSEL)';
params.vcsel.driver         = 'Microchip SY88922V (2.5 Gbps Current Switch Driver)';
params.vcsel.Pt_avg_W       = 0.60e-3;     % Conservative min coupled avg power @ 7 mA [W]
params.vcsel.Pt_avg_dBm     = 10 * log10(params.vcsel.Pt_avg_W / 1e-3); % -2.218 dBm
params.vcsel.ER_dB          = 10.0;        % Extinction ratio [dB] (10:1)
params.vcsel.ER_lin         = 10^(10.0/10);
params.vcsel.I_th_mA        = 1.5;         % Typical threshold current [mA] (max 3.0 mA)
params.vcsel.I_bias_mA      = 3.2;         % Pre-bias above max threshold [mA]
params.vcsel.I_mod_mA       = 7.6;         % Modulation swing [mA] (avg ~7.0 mA, peak 10.8 mA)
params.vcsel.Vf_V           = 1.9;         % Typical forward voltage [V]
params.vcsel.tr_20_80_s     = 90e-12;      % Datasheet 20-80% rise time [s]
params.vcsel.tr_10_90_s     = 90e-12 * 1.48; % 10-90% equivalent (~133 ps)
params.vcsel.tr_driver_s    = 74e-12 * 1.48; % SY88922V 10-90% (~110 ps)
params.vcsel.tr_tx_s        = hypot(params.vcsel.tr_10_90_s, params.vcsel.tr_driver_s);
params.vcsel.BW_tx_Hz       = 0.35 / params.vcsel.tr_tx_s; % ~2.03 GHz
params.vcsel.dlambda_nm     = 0.60;        % RMS spectral width [nm] (IEEE 802.3 850 nm VCSEL)
params.vcsel.RIN_dB_Hz      = -130.0;      % Typical VCSEL RIN [dB/Hz]
params.vcsel.RIN_lin        = 10^(-130.0/10);
params.vcsel.tia_mode       = params.tia.mode5k; % 5 kOhm TIA prevents saturation
params.vcsel.fiber_BW_MHz_km = params.fiber.BW_EMB_MHz_km; % 2000 MHz*km EMB

%% DESIGN A (ALTERNATIVE): 850 nm High-Speed LED — TT Electronics OPF372A
params.led.label            = 'Design A: LED (OPF372A)';
params.led.part             = 'TT Electronics OPF372A (850 nm ST GaAlAs LED)';
params.led.driver           = 'Analog Devices MAX3967A (270 Mbps LED Driver)';
params.led.Pt_peak_W        = 29.0e-6;     % Typical coupled peak power into 50/125 um @ 100 mA [W]
params.led.ER_dB            = 15.0;        % High ER with minimal pre-bias [dB]
params.led.ER_lin           = 10^(15.0/10);
params.led.Pt_zero_W        = params.led.Pt_peak_W / params.led.ER_lin;
params.led.Pt_avg_W         = 0.5 * (params.led.Pt_peak_W + params.led.Pt_zero_W);
params.led.Pt_avg_dBm       = 10 * log10(params.led.Pt_avg_W / 1e-3); % -18.25 dBm
params.led.I_drive_mA       = 100.0;       % Peak forward current [mA]
params.led.Vf_V             = 1.8;         % Typical forward voltage [V]
params.led.tr_10_90_s       = 6.0e-9;      % Datasheet 10-90% rise time (no peaking) [s]
params.led.tr_peaked_s      = 4.2e-9;      % With MAX3967A capacitive peaking [s]
params.led.tr_driver_s      = 0.60e-9;     % MAX3967A driver edge [s]
params.led.tr_tx_s          = hypot(params.led.tr_10_90_s, params.led.tr_driver_s);
params.led.BW_tx_Hz         = 0.35 / params.led.tr_tx_s; % ~58.0 MHz
params.led.dlambda_nm       = 50.0;        % Datasheet spectral FWHM [nm]
params.led.RIN_dB_Hz        = -150.0;      % Incoherent LED (negligible RIN)
params.led.RIN_lin          = 10^(-150.0/10);
params.led.tia_mode         = params.tia.mode20k; % 20 kOhm TIA for max sensitivity
params.led.fiber_BW_MHz_km  = params.fiber.BW_OFL_MHz_km; % 1500 MHz*km OFL

%% Estimated Bill of Materials (BOM) — USD, Reference Date: December 2026
% Sources: DigiKey / Mouser / FS.com / Corning Distribution
params.bom.date = 'December 2026';
params.bom.currency = 'USD';
params.bom.designA_LED = {
    '850 nm High-Speed LED (ST)',       'OPF372A',          'TT Electronics',  1,  22.00, 'DigiKey / Mouser';
    '270 Mbps LED Driver IC',           'MAX3967AETG+',     'Analog Devices',  1,  10.13, 'DigiKey';
    '1 km OM3 50/125 um MMF Cable',     'ClearCurve OM3',   'Corning / FS.com',1, 240.00, 'FS.com Bulk 1 km';
    'ST Multimode Connectors (Male)',   'ST-MM-50-C',       'Amphenol / Corning',2, 4.50, 'DigiKey / Mouser';
    'Si PIN Photodiode (ST Receptacle)','OPF432',           'TT Electronics',  1,  32.00, 'Mouser / Farnell';
    'Wideband Selectable TIA IC',       'OPA857IRGTT',      'Texas Instruments',1,  6.50, 'DigiKey';
    '270 Mbps Limiting Amplifier',      'MAX3969ETP+',      'Analog Devices',  1,   5.80, 'DigiKey';
    'High-Speed Comparator (Decision)', 'TLV3501AIDBVT',    'Texas Instruments',1,  2.80, 'DigiKey';
    '4-Layer RF PCBs, LDOs, Passives',  'Custom Tx/Rx PCB', 'JLCPCB / DigiKey',2,  18.00, 'JLCPCB + DigiKey';
    'Shielded Aluminum Enclosures',     '1590B-EMI',        'Hammond Mfg.',    2,  11.50, 'Mouser'
};

params.bom.designB_VCSEL = {
    '850 nm VCSEL Laser Diode (ST)',    'OPV314YAT',        'TT Electronics',  1,  38.00, 'DigiKey / Mouser';
    '2.5 Gbps VCSEL Current Driver',    'SY88922VKG',       'Microchip',       1,  16.50, 'DigiKey / Mouser';
    '1 km OM3 50/125 um MMF Cable',     'ClearCurve OM3',   'Corning / FS.com',1, 240.00, 'FS.com Bulk 1 km';
    'ST Multimode Connectors (Male)',   'ST-MM-50-C',       'Amphenol / Corning',2, 4.50, 'DigiKey / Mouser';
    'Si PIN Photodiode (ST Receptacle)','OPF432',           'TT Electronics',  1,  32.00, 'Mouser / Farnell';
    'Wideband Selectable TIA IC',       'OPA857IRGTT',      'Texas Instruments',1,  6.50, 'DigiKey';
    '270 Mbps Limiting Amplifier',      'MAX3969ETP+',      'Analog Devices',  1,   5.80, 'DigiKey';
    'High-Speed Comparator (Decision)', 'TLV3501AIDBVT',    'Texas Instruments',1,  2.80, 'DigiKey';
    'APC Safety Loop & 4-Layer PCBs',   'Custom Tx/Rx+APC', 'JLCPCB / DigiKey',2,  24.00, 'JLCPCB + DigiKey';
    'Shielded Enclosures + Heat Sink',  '1590B-EMI + HS',   'Hammond / Wakefield',2,14.00,'Mouser'
};

end
