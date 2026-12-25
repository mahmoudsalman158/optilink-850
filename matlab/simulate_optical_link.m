function sim = simulate_optical_link(params, design, Pr_avg_dBm, N_bits, sps, seed)
% SIMULATE_OPTICAL_LINK Physics-based time-domain simulator for a 100 Mbps
% OOK-NRZ optical fiber communication link (Tx -> MMF -> PIN -> TIA -> LPF -> Decision).
%
% Inputs:
%   params     - struct from link_parameters()
%   design     - params.vcsel or params.led
%   Pr_avg_dBm - target average received optical power [dBm] (set [] to use link budget)
%   N_bits     - number of PRBS bits to simulate (e.g., 20000 for BER, 4096 for eye)
%   sps        - samples per bit (e.g., 16 -> fs = 1.6 GHz)
%   seed       - RNG seed for deterministic reproducibility
%
% Outputs:
%   sim        - struct containing waveforms, noise stats, empirical Q, BER, eye data

if nargin < 4 || isempty(N_bits), N_bits = 4096; end
if nargin < 5 || isempty(sps),    sps = 16; end
if nargin < 6 || isempty(seed),   seed = 42; end

rng(seed, 'twister');

Rb = params.sys.Rb;
Tb = params.sys.Tb;
fs = Rb * sps;
dt = 1 / fs;
L_km = params.sys.L_km;

% 1. Generate balanced pseudo-random NRZ bit sequence (PRBS-like)
bits = randi([0, 1], 1, N_bits);
% Rectangular NRZ electrical input waveform (0 to 1 normalized)
tx_bits_up = repelem(double(bits), sps);
N_samp = numel(tx_bits_up);
t = (0:N_samp-1) * dt;

% 2. Optical Transmitter: Extinction Ratio & Tx Rise-Time Dynamics
ER = design.ER_lin;
Pt_avg = design.Pt_avg_W;
Pt_0 = 2 * Pt_avg / (ER + 1);
Pt_1 = ER * Pt_0;

% Ideal optical waveform before Tx bandwidth limitation
P_tx_ideal = Pt_0 + (Pt_1 - Pt_0) * tx_bits_up;

% Apply 1st-order transmitter electro-optic low-pass response (f_c = 0.35 / tr_tx)
fc_tx = design.BW_tx_Hz;
P_tx = apply_single_pole_lpf(P_tx_ideal, fc_tx, fs);

% 3. Multimode Optical Fiber Channel: Attenuation + Modal & Chromatic Dispersion
if isempty(Pr_avg_dBm)
    loss_lin = 10^(-params.channel.L_total_dB / 10);
    Pr_avg_W = Pt_avg * loss_lin;
else
    Pr_avg_W = 1e-3 * 10^(Pr_avg_dBm / 10);
    loss_lin = Pr_avg_W / Pt_avg;
end

% Fiber pulse broadening (Gaussian impulse response model):
% Modal dispersion: tr_mod = 0.44 / (BW_MHz_km / L_km)
tr_mod = 0.44 / (design.fiber_BW_MHz_km * 1e6 / L_km);
% Chromatic dispersion: tr_chrom = |D| * dlambda * L
tr_chrom = abs(params.fiber.D_ps_nm_km) * 1e-12 * design.dlambda_nm * L_km;
tr_fiber = hypot(tr_mod, tr_chrom);
fc_fiber = 0.35 / tr_fiber;

% Apply Gaussian fiber low-pass transfer function H_f(f) = exp(-0.3466 * (f/fc_fiber)^2)
P_rx_opt = apply_gaussian_lpf(P_tx * loss_lin, fc_fiber, fs);
P_rx_opt = max(P_rx_opt, 0); % optical power is strictly non-negative

% 4. PIN Photodiode Conversion & Bandwidth
R = params.pd.R_AW;
Id = params.pd.Id_25C;
I_pd_ideal = R * P_rx_opt + Id;
I_pd = apply_single_pole_lpf(I_pd_ideal, params.pd.BW_Hz, fs);

% 5. Additive Physical Noise at TIA Input (Before Receiver LPF)
% All noise processes are generated as white Gaussian samples with exact two-sided
% PSD over simulation bandwidth (fs/2), so after filtering through the TIA + 4th-order
% Bessel LPF, their integrated variance matches S_i * B_n identically!
q = params.const.q;
kB = params.const.kB;
T = params.const.T0;
Rf = design.tia_mode.Rf;
B_nyq = fs / 2;

% Signal-dependent shot noise (mark vs space exact instantaneous variance!)
var_shot_inst = 2 * q * max(I_pd, 0) * B_nyq;
i_noise_shot  = sqrt(var_shot_inst) .* randn(1, N_samp);

% Thermal noise of feedback resistor Rf
S_th = 4 * kB * T / Rf;
i_noise_th = sqrt(S_th * B_nyq) * randn(1, N_samp);

% Active TIA amplifier excess noise
S_amp = params.tia.S_i_amp_A2_Hz;
i_noise_amp = sqrt(S_amp * B_nyq) * randn(1, N_samp);

% Laser Relative Intensity Noise (RIN)
var_rin_inst = design.RIN_lin * (max(I_pd - Id, 0).^2) * B_nyq;
i_noise_rin  = sqrt(var_rin_inst) .* randn(1, N_samp);

% Ambient/EMI residual floor
S_amb = (params.rx_post.i_amb_rms^2) / params.sys.B_lpf_3dB;
i_noise_amb = sqrt(S_amb * B_nyq) * randn(1, N_samp);

I_total_in = I_pd + i_noise_shot + i_noise_th + i_noise_amp + i_noise_rin + i_noise_amb;

% 6. TIA Transimpedance Gain & Bandwidth + Soft Saturation Check
V_tia_raw = I_total_in * Rf;
V_tia_bw  = apply_single_pole_lpf(V_tia_raw, design.tia_mode.BW_Hz, fs);
% Soft linear saturation check at OPA857 swing limit
V_tia = min(max(V_tia_bw, -params.tia.V_swing_max), params.tia.V_swing_max);

% 7. Post-Detection 4th-Order Bessel Low-Pass Filter (f_3dB = 75 MHz)
% Exact analog Bessel prototype transformed to digital via bilinear transform
% (preserves maximally flat group delay / minimal overshoot for NRZ eye!)
[b_bess, a_bess, Bn_bessel, gd_samp, Bn_rx_casc] = design_bessel4_lpf(params.sys.B_lpf_3dB, design.tia_mode.BW_Hz, fs);
V_filt = filter(b_bess, a_bess, V_tia);

% Also compute noiseless filtered signal to measure exact ISI & optimal sampling instant
V_clean_tia = apply_single_pole_lpf(I_pd * Rf, design.tia_mode.BW_Hz, fs);
V_clean_filt = filter(b_bess, a_bess, V_clean_tia);

% 8. Optimal Sampling Instant (Find phase within [1..sps] maximizing eye opening)
guard_bits = 12; % discard initial filter transient
valid_bits = (guard_bits + 1):(N_bits - guard_bits);
best_eye = -Inf;
best_offset = round(sps / 2);

% Search across candidate sample delays near nominal group delay
base_delay = round(gd_samp);
for d_shift = -sps:sps
    idx = (valid_bits - 1) * sps + round(sps/2) + base_delay + d_shift;
    if min(idx) < 1 || max(idx) > N_samp, continue; end
    s_clean = V_clean_filt(idx);
    b_val   = bits(valid_bits);
    min1 = min(s_clean(b_val == 1));
    max0 = max(s_clean(b_val == 0));
    eye_open = min1 - max0;
    if eye_open > best_eye
        best_eye = eye_open;
        best_offset = base_delay + d_shift;
    end
end

sample_idx = (valid_bits - 1) * sps + round(sps/2) + best_offset;
% Clamp safety
valid_mask = (sample_idx >= 1) & (sample_idx <= N_samp);
valid_bits = valid_bits(valid_mask);
sample_idx = sample_idx(valid_mask);

rx_samples = V_filt(sample_idx);
rx_clean_samples = V_clean_filt(sample_idx);
tx_valid_bits = bits(valid_bits);

% 9. Optimal Threshold & Bit Decision
s1 = rx_samples(tx_valid_bits == 1);
s0 = rx_samples(tx_valid_bits == 0);
mu1 = mean(s1);  sig1 = std(s1);
mu0 = mean(s0);  sig0 = std(s0);

V_th = (sig0 * mu1 + sig1 * mu0) / (sig1 + sig0);
rx_bits = double(rx_samples > V_th);

% Bit errors (direct Monte Carlo count)
n_errors = sum(rx_bits ~= tx_valid_bits);
ber_mc   = n_errors / numel(tx_valid_bits);

% Empirical Q-factor and extrapolated BER from time-domain eye-center statistics
Q_emp   = (mu1 - mu0) / (sig1 + sig0);
ber_emp = 0.5 * erfc(Q_emp / sqrt(2));

% Worst-case eye opening (ISI metric from noiseless waveform)
eye_height_clean = min(rx_clean_samples(tx_valid_bits == 1)) - ...
                   max(rx_clean_samples(tx_valid_bits == 0));
eye_nom_swing    = (R * (Pt_1 - Pt_0) * loss_lin) * Rf;
eye_closure_dB   = -10 * log10(max(eye_height_clean / eye_nom_swing, 1e-6));

% Measure simulated 10%-90% step rise time of full cascaded channel (Tx+Fiber+PD+TIA+LPF)
step_in = [zeros(1, 10*sps), ones(1, 30*sps)];
step_tx = apply_single_pole_lpf(step_in, fc_tx, fs);
step_fb = apply_gaussian_lpf(step_tx, fc_fiber, fs);
step_pd = apply_single_pole_lpf(step_fb, params.pd.BW_Hz, fs);
step_ta = apply_single_pole_lpf(step_pd, design.tia_mode.BW_Hz, fs);
step_out = filter(b_bess, a_bess, step_ta);
step_out = step_out / max(step_out);
i10 = find(step_out >= 0.10, 1, 'first');
i90 = find(step_out >= 0.90, 1, 'first');
tr_sim_total = (i90 - i10) * dt;

% Also measure channel-only (before Bessel post-filter) 10-90% rise time
step_ch = step_ta / max(step_ta);
c10 = find(step_ch >= 0.10, 1, 'first');
c90 = find(step_ch >= 0.90, 1, 'first');
tr_sim_channel = (c90 - c10) * dt;

%% Pack Outputs
sim.t              = t;
sim.fs             = fs;
sim.sps            = sps;
sim.bits           = bits;
sim.tx_bits_up     = tx_bits_up;
sim.P_tx           = P_tx;
sim.P_rx_opt       = P_rx_opt;
sim.I_pd           = I_pd;
sim.V_tia          = V_tia;
sim.V_filt         = V_filt;
sim.V_clean_filt   = V_clean_filt;
sim.Pr_avg_W       = Pr_avg_W;
sim.Pr_avg_dBm     = 10 * log10(Pr_avg_W / 1e-3);
sim.valid_bits     = valid_bits;
sim.sample_idx     = sample_idx;
sim.rx_bits        = rx_bits;
sim.tx_valid_bits  = tx_valid_bits;
sim.V_th           = V_th;
sim.mu1            = mu1;
sim.mu0            = mu0;
sim.sig1           = sig1;
sim.sig0           = sig0;
sim.Q_emp          = Q_emp;
sim.ber_emp        = ber_emp;
sim.ber_mc         = ber_mc;
sim.n_errors       = n_errors;
sim.n_bits_eval    = numel(tx_valid_bits);
sim.best_offset    = best_offset;
sim.eye_height_clean = eye_height_clean;
sim.eye_nom_swing    = eye_nom_swing;
sim.eye_closure_dB   = eye_closure_dB;
sim.tr_sim_channel = tr_sim_channel;
sim.tr_sim_total   = tr_sim_total;
sim.Bn_bessel      = Bn_bessel;
sim.Bn_rx_casc     = Bn_rx_casc;
sim.saturated      = any(abs(V_tia_bw) >= params.tia.V_swing_max);

end

%% ==================== Helper DSP Functions ====================

function y = apply_single_pole_lpf(x, fc, fs)
% Exact frequency-domain 1st-order causal low-pass filter H(f) = 1 / (1 + j*f/fc)
N = numel(x);
Nfft = 2^nextpow2(N + 256);
f = (0:Nfft-1) * (fs / Nfft);
f(f > fs/2) = f(f > fs/2) - fs;
H = 1 ./ (1 + 1i * (f / fc));
Y = fft(x, Nfft) .* H;
y = real(ifft(Y));
y = y(1:N);
end

function y = apply_gaussian_lpf(x, fc, fs)
% Linear-phase Gaussian low-pass filter for multimode fiber dispersion:
% |H(f)| = exp(-0.5 * ln(2) * (f / fc)^2) => |H(fc)|^2 = 0.5 (-3 dB optical)
N = numel(x);
Nfft = 2^nextpow2(N + 256);
f = (0:Nfft-1) * (fs / Nfft);
f(f > fs/2) = f(f > fs/2) - fs;
H = exp(-0.5 * log(2) * (f / fc).^2);
Y = fft(x, Nfft) .* H;
y = real(ifft(Y));
y = y(1:N);
end

function [b, a, Bn, gd_samp, Bn_casc] = design_bessel4_lpf(fc_3dB, fc_tia, fs)
% 4th-order Bessel analog low-pass filter scaled so |H(j*2*pi*fc_3dB)| = 1/sqrt(2),
% converted via bilinear transform with exact noise-equivalent bandwidth Bn
% and cascaded TIA+Bessel noise-equivalent bandwidth Bn_casc.
w_3dB_norm = 2.113917675;
wc_pre = 2 * fs * tan(pi * fc_3dB / fs);
scale = wc_pre / w_3dB_norm;

num_s = 105 * (scale^4);
den_s = [1, 10*scale, 45*scale^2, 105*scale^3, 105*scale^4];
[b, a] = bilinear(num_s, den_s, fs);

[H_resp, f_vec] = freqz(b, a, 16384, fs);
H_bess_sq = (abs(H_resp) / abs(H_resp(1))).^2;
Bn = trapz(f_vec, H_bess_sq);
H_tia_sq = 1 ./ (1 + (f_vec / fc_tia).^2);
Bn_casc = trapz(f_vec, H_bess_sq .* H_tia_sq);

gd_samp = (1 / scale) * fs;
end
