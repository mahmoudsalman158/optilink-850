%% GENERATE_MATLAB_3D_SURFACES.M
% Authentic MATLAB R2021a 3D Surface, Terrain & Waterfall Visuals (300 DPI)
% OptiLink 850 — 100 Mbps, 1 km, 850 nm Optical Fiber Communication System
% Faculty of Engineering, Zagazig University | Supervised by Dr. Reem Hamada

clear; clc; close all;
params = link_parameters();

scriptDir = fileparts(mfilename('fullpath'));
figDir    = fullfile(scriptDir, 'figures');
webFigDir = fullfile(scriptDir, '..', 'website', 'public', 'figures');
if ~exist(figDir, 'dir'), mkdir(figDir); end
if ~exist(webFigDir, 'dir'), mkdir(webFigDir); end

% Studio Photonics Dark Palette (Obsidian Instrument Look)
BG_FIG  = [0.035 0.055 0.100];
BG_AX   = [0.055 0.085 0.145];
TXT_PRI = [0.94  0.96  0.99];
TXT_DIM = [0.68  0.76  0.86];
GRID_C  = [0.22  0.30  0.44];

q   = params.const.q;
kB  = params.const.kB;
Rpd = params.pd.R_AW;
D_ps = abs(params.fiber.D_ps_nm_km); % 97.81 ps/(nm*km)

%% =========================================================================
%  FIGURE 12: 3D BER SENSITIVITY & DISPERSION WALL (P_r x L) — MATLAB surfc
%  =========================================================================
Pr_s   = linspace(-42, -22, 60);      % dBm (sweeps across sensitivity cliff)
L_s    = linspace(0.2, 2.5, 45);      % km
[PPs, LLs] = meshgrid(Pr_s, L_s);
logBER_vcsel = zeros(size(PPs));
logBER_led   = zeros(size(PPs));

ER_v    = params.vcsel.ER_lin;
Rf_v    = params.tia.mode5k.Rf;
S_amp   = params.tia.S_i_amp_A2_Hz;
RIN_v   = params.vcsel.RIN_lin;
T0      = params.const.T0;
Id0     = params.pd.Id_25C;
Tb      = params.sys.Tb;

ER_l    = params.led.ER_lin;
Rf_l    = params.tia.mode20k.Rf;
RIN_l   = params.led.RIN_lin;

for ii = 1:numel(PPs)
    Pr_W = 1e-3 * 10^(PPs(ii) / 10);
    L    = LLs(ii);

    % --- Design B (VCSEL, 5 kOhm, Bn = 66.20 MHz) ---
    P1v = 2 * Pr_W * ER_v / (ER_v + 1); P0v = 2 * Pr_W / (ER_v + 1);
    I1v = Rpd * P1v; I0v = Rpd * P0v;
    Bn_v = 66.20e6;
    v_fix_v = 4*kB*T0*Bn_v/Rf_v + S_amp*Bn_v + 2*q*Id0*Bn_v;
    s1v = sqrt(v_fix_v + 2*q*I1v*Bn_v + RIN_v*I1v^2*Bn_v);
    s0v = sqrt(v_fix_v + 2*q*I0v*Bn_v + RIN_v*I0v^2*Bn_v);
    tr_v = sqrt(params.vcsel.tr_tx_s^2 + (D_ps*1e-12*params.vcsel.dlambda_nm*L)^2 + ((0.44/2000e6)*L)^2 + params.pd.tr_s^2 + params.tia.mode5k.tr_s^2);
    rat_v = tr_v / (0.70 * Tb);
    isi_v = 1.0 - 0.03 * rat_v^2;
    Qv = max(0.05, isi_v * (I1v - I0v) / (s1v + s0v));
    logBER_vcsel(ii) = max(-15, min(-0.5, log10(max(0.5*erfc(min(Qv,8.2)/sqrt(2)), 1e-15))));

    % --- Design A (LED, 20 kOhm, Bn = 63.13 MHz, Δλ = 50 nm -> massive dispersion wall!) ---
    P1l = 2 * Pr_W * ER_l / (ER_l + 1); P0l = 2 * Pr_W / (ER_l + 1);
    I1l = Rpd * P1l; I0l = Rpd * P0l;
    Bn_l = 63.13e6;
    v_fix_l = 4*kB*T0*Bn_l/Rf_l + S_amp*Bn_l + 2*q*Id0*Bn_l;
    s1l = sqrt(v_fix_l + 2*q*I1l*Bn_l + RIN_l*I1l^2*Bn_l);
    s0l = sqrt(v_fix_l + 2*q*I0l*Bn_l + RIN_l*I0l^2*Bn_l);
    tr_l = sqrt(params.led.tr_tx_s^2 + (D_ps*1e-12*params.led.dlambda_nm*L)^2 + ((0.44/1500e6)*L)^2 + params.pd.tr_s^2 + params.tia.mode20k.tr_s^2);
    rat_l = tr_l / (0.70 * Tb);
    if rat_l <= 0.9
        isi_l = 1.0;
        ber_floor = 0;
    else
        % Irreducible ISI closure floor matching MATLAB Fig. 5 (1.35e-8 @ L = 1.0 km)
        isi_l = max(0.08, exp(-1.25 * (rat_l - 0.9)^1.5));
        ber_floor = min(0.25, 1.35e-8 * 10^(3.4 * (L - 1.0)));
    end
    Ql = max(0.05, isi_l * (I1l - I0l) / (s1l + s0l));
    ber_l = 0.5*erfc(min(Ql,8.2)/sqrt(2)) + ber_floor;
    logBER_led(ii) = max(-15, min(-0.5, log10(max(ber_l, 1e-15))));
end

f12 = figure('Visible','off','Position',[60 60 1320 760],'Color',BG_FIG,'InvertHardcopy','off');
ax12 = axes('Parent',f12);
hold(ax12, 'on');

sc = surfc(ax12, PPs, LLs, logBER_vcsel, 'EdgeColor','none', 'FaceAlpha',0.95);
sc(2).ZLocation = -15.3;
sc(2).LineWidth = 1.1;

% Translucent LED Dispersion Wall Mesh Overlay (Amber-Crimson)
mesh(ax12, PPs, LLs, logBER_led, 'FaceColor',[0.95 0.55 0.12], 'FaceAlpha',0.34, ...
    'EdgeColor',[1.0 0.72 0.25], 'EdgeAlpha',0.48);

% Translucent BER = 10^-9 compliance reference plane
[Pp, Lp] = meshgrid([-42 -22], [0.2 2.5]);
surf(ax12, Pp, Lp, -9*ones(size(Pp)), 'FaceColor',[0.06 0.78 0.54], 'FaceAlpha',0.22, ...
    'EdgeColor',[0.15 0.95 0.68], 'LineWidth',1.3, 'LineStyle','--');

% Sensitivity Pin @ L = 1.0 km, Pr = -36.53 dBm, BER = 10^-9
plot3(ax12, [-36.53 -36.53], [1.0 1.0], [-15.3 -9.0], '--', 'Color',[0.25 0.95 1.0], 'LineWidth',2.2);
scatter3(ax12, -36.53, 1.0, -9.0, 140, [0.15 0.96 0.68], 'filled', 'MarkerEdgeColor','w', 'LineWidth',1.6);
text(ax12, -31.8, 0.32, -12.5, {'\bfVCSEL Sensitivity Pin','P_r = -36.53 dBm @ L = 1.0 km','BER = 10^{-9} (Margin +28.71 dB)'}, ...
    'Color',[0.85 1.0 0.95],'FontSize',9.8,'BackgroundColor',[0.04 0.14 0.12],'EdgeColor',[0.15 0.92 0.65],'Margin',5);
text(ax12, -26.5, 1.85, -3.2, {'\bfLED Chromatic ISI Wall (Mesh)','\Delta\lambda = 50 nm -> Fails > 0.8 km'}, ...
    'Color',[1.0 0.92 0.78],'FontSize',9.8,'BackgroundColor',[0.18 0.09 0.03],'EdgeColor',[1.0 0.68 0.20],'Margin',5);

set(ax12, 'Color',BG_AX, 'XColor',TXT_DIM, 'YColor',TXT_DIM, 'ZColor',TXT_DIM, ...
    'GridColor',GRID_C, 'GridAlpha',0.55, 'FontName','Segoe UI', 'FontSize',11, 'LineWidth',1.0);
grid(ax12, 'on');
colormap(ax12, turbo(256));
caxis(ax12, [-15 -1]);
cb12 = colorbar(ax12, 'Color',TXT_PRI, 'FontSize',10);
cb12.Label.String = 'log_{10}(BER)  [Green Plane = 10^{-9} Spec]';
cb12.Label.Color  = TXT_PRI;
cb12.Label.FontWeight = 'bold';

lighting(ax12, 'gouraud'); camlight(ax12, 'headlight'); camlight(ax12, 'right');
view(ax12, -40, 26);
zlim(ax12, [-15.3 -0.5]);

xlabel(ax12, 'Received Optical Power P_r (dBm)', 'Color',TXT_PRI, 'FontWeight','bold', 'FontSize',12);
ylabel(ax12, 'OM3 Fiber Length L (km)', 'Color',TXT_PRI, 'FontWeight','bold', 'FontSize',12);
zlabel(ax12, 'log_{10}(BER)', 'Color',TXT_PRI, 'FontWeight','bold', 'FontSize',12);
title(ax12, 'MATLAB R2021a 3D Surface — VCSEL Sensitivity Waterfall vs. LED Chromatic Dispersion Wall', ...
    'Color',TXT_PRI, 'FontSize',13.5, 'FontWeight','bold');

exportgraphics(f12, fullfile(figDir, 'fig12_matlab3d_ber_surface.png'), 'Resolution',300, 'BackgroundColor',BG_FIG);
copyfile(fullfile(figDir, 'fig12_matlab3d_ber_surface.png'), fullfile(webFigDir, 'fig12_matlab3d_ber_surface.png'));
close(f12);

%% =========================================================================
%  FIGURE 13: 3D EYE-DIAGRAM PROBABILITY TERRAIN (VCSEL vs. LED) — MATLAB surf
%  =========================================================================
rng(42);
N_bits = 1200;
sps    = 24;
bits   = randi([0 1], 1, N_bits);
tx_raw = repelem(double(bits), sps);
Fs     = params.sys.Rb * sps;

% Build 4th-order Bessel-like smooth impulse filters matching exact tr_sys
% VCSEL: tr_sys = 3.50 ns => fc ~ 100 MHz
% LED:   tr_sys = 8.71 ns => fc ~ 40.2 MHz
[b_v, a_v] = butter(4, (100e6) / (Fs/2));
[b_l, a_l] = butter(4, (40.2e6) / (Fs/2));

rx_v = filter(b_v, a_v, tx_raw) * 826 + randn(size(tx_raw)) * 12; % mV (5 kOhm nominal)
rx_l = filter(b_l, a_l, tx_raw) * 172 + randn(size(tx_raw)) * 11; % mV (20 kOhm nominal)

% Build 2-UI 2D density histograms
nU = 2 * sps;
nY = 64;
t_ui = linspace(0, 2.0, nU);

[Zv, yv] = buildEyeDensity(rx_v, sps, nY, 900);
[Zl, yl] = buildEyeDensity(rx_l, sps, nY, 200);

f13 = figure('Visible','off','Position',[60 60 1380 680],'Color',BG_FIG,'InvertHardcopy','off');
tl13 = tiledlayout(f13, 1, 2, 'TileSpacing','compact', 'Padding','loose');

% Tile 1: Design B (VCSEL)
ax13a = nexttile(tl13, 1);
[Tv, Yv] = meshgrid(t_ui, yv);
surf(ax13a, Tv, Yv, Zv, 'EdgeColor','none');
set(ax13a, 'Color',BG_AX, 'XColor',TXT_DIM, 'YColor',TXT_DIM, 'ZColor',TXT_DIM, 'GridColor',GRID_C, 'GridAlpha',0.55, 'FontName','Segoe UI', 'FontSize',10);
colormap(ax13a, hot(256));
lighting(ax13a, 'gouraud'); camlight(ax13a, 'headlight');
view(ax13a, -34, 42); grid(ax13a, 'on');
xlabel(ax13a, 'Normalized Time (UI)', 'Color',TXT_PRI, 'FontWeight','bold');
ylabel(ax13a, 'TIA Output Voltage (mV)', 'Color',TXT_PRI, 'FontWeight','bold');
zlabel(ax13a, 'Normalized Trace Density', 'Color',TXT_PRI, 'FontWeight','bold');
title(ax13a, 'Design B — VCSEL (OPV314YAT, 5 k\Omega): Wide Open 3D Eye', 'Color',[0.35 0.92 0.72], 'FontSize',12, 'FontWeight','bold');

% Tile 2: Design A (LED)
ax13b = nexttile(tl13, 2);
[Tl, Yl] = meshgrid(t_ui, yl);
surf(ax13b, Tl, Yl, Zl, 'EdgeColor','none');
set(ax13b, 'Color',BG_AX, 'XColor',TXT_DIM, 'YColor',TXT_DIM, 'ZColor',TXT_DIM, 'GridColor',GRID_C, 'GridAlpha',0.55, 'FontName','Segoe UI', 'FontSize',10);
colormap(ax13b, hot(256));
lighting(ax13b, 'gouraud'); camlight(ax13b, 'headlight');
view(ax13b, -34, 42); grid(ax13b, 'on');
xlabel(ax13b, 'Normalized Time (UI)', 'Color',TXT_PRI, 'FontWeight','bold');
ylabel(ax13b, 'TIA Output Voltage (mV)', 'Color',TXT_PRI, 'FontWeight','bold');
zlabel(ax13b, 'Normalized Trace Density', 'Color',TXT_PRI, 'FontWeight','bold');
title(ax13b, 'Design A — LED (OPF372A, 20 k\Omega): 4.89 ns Chromatic ISI Closure', 'Color',[1.0 0.72 0.25], 'FontSize',12, 'FontWeight','bold');

sgtitle(f13, 'MATLAB R2021a 3D Eye-Diagram Probability Density Terrain (100 Mbps, 1.0 km OM3)', ...
    'Color',TXT_PRI, 'FontSize',14, 'FontWeight','bold');

exportgraphics(f13, fullfile(figDir, 'fig13_matlab3d_eye_comparison.png'), 'Resolution',300, 'BackgroundColor',BG_FIG);
copyfile(fullfile(figDir, 'fig13_matlab3d_eye_comparison.png'), fullfile(webFigDir, 'fig13_matlab3d_eye_comparison.png'));
close(f13);

%% =========================================================================
%  FIGURE 14: 3D TIA LINEARITY & THERMAL Q-FACTOR CLIFF (5 kOhm vs 20 kOhm)
%  =========================================================================
Pr_vec = linspace(-40, -4, 60);  % dBm
T_vec  = linspace(0, 85, 35);    % deg C
[PP, TT] = meshgrid(Pr_vec, T_vec);
Q_5k  = zeros(size(PP));
Q_20k = zeros(size(PP));

for ii = 1:numel(PP)
    Pr_W = 1e-3 * 10^(PP(ii)/10);
    T_K  = TT(ii) + 273.15;
    Id_T = params.pd.Id_25C * 2^((TT(ii) - 25)/10);
    P1   = 2 * Pr_W * ER_v / (ER_v + 1);
    P0   = 2 * Pr_W / (ER_v + 1);
    I1   = Rpd * P1;
    I0   = Rpd * P0;

    % Mode 5 kOhm (Linear ceiling = 300 uA => -5.23 dBm)
    Bn5 = 66.20e6;
    v_th5 = 4*kB*T_K*Bn5/5e3; v_amp5 = S_amp*Bn5; v_dk5 = 2*q*Id_T*Bn5;
    s1_5 = sqrt(v_th5 + v_amp5 + v_dk5 + 2*q*I1*Bn5 + RIN_v*I1^2*Bn5);
    s0_5 = sqrt(v_th5 + v_amp5 + v_dk5 + 2*q*I0*Bn5 + RIN_v*I0^2*Bn5);
    I1_eff5 = min(I1, 300e-6);
    sat_pen5 = 1.0;
    if I1 > 300e-6, sat_pen5 = max(0.15, exp(-0.8 * (I1/300e-6 - 1))); end
    Q_5k(ii) = min(42, sat_pen5 * (I1_eff5 - I0) / (s1_5 + s0_5));

    % Mode 20 kOhm (Linear ceiling = 75 uA => -11.25 dBm => HARD OVERLOAD CLIFF!)
    Bn20 = 63.13e6;
    v_th20 = 4*kB*T_K*Bn20/20e3; v_amp20 = S_amp*Bn20; v_dk20 = 2*q*Id_T*Bn20;
    s1_20 = sqrt(v_th20 + v_amp20 + v_dk20 + 2*q*I1*Bn20 + RIN_v*I1^2*Bn20);
    s0_20 = sqrt(v_th20 + v_amp20 + v_dk20 + 2*q*I0*Bn20 + RIN_v*I0^2*Bn20);
    if I1 <= 75e-6
        Q_20k(ii) = min(42, (I1 - I0) / (s1_20 + s0_20));
    else
        % Saturation distortion collapse above 1.50 V OPA857 rail
        ov = I1 / 75e-6;
        Q_20k(ii) = max(1.2, 18 * exp(-1.25 * (ov - 1)));
    end
end

f14 = figure('Visible','off','Position',[60 60 1280 760],'Color',BG_FIG,'InvertHardcopy','off');
ax14 = axes('Parent',f14,'Color',BG_AX,'XColor',TXT_DIM,'YColor',TXT_DIM,'ZColor',TXT_DIM, ...
    'GridColor',GRID_C,'GridAlpha',0.55,'FontName','Segoe UI','FontSize',11);
hold(ax14, 'on'); grid(ax14, 'on');

surf(ax14, PP, TT, Q_5k, 'FaceColor',[0.08 0.72 0.88], 'FaceAlpha',0.85, 'EdgeColor',[0.25 0.88 1.0], 'EdgeAlpha',0.18);
surf(ax14, PP, TT, Q_20k, 'FaceColor',[0.92 0.22 0.36], 'FaceAlpha',0.72, 'EdgeColor',[1.0 0.45 0.55], 'EdgeAlpha',0.20);

% Nominal VCSEL Operating Plane at P_r = -7.82 dBm
plot3(ax14, [-7.82 -7.82], [25 25], [0 42], '--', 'Color',[0.98 0.82 0.24], 'LineWidth',2.4);
scatter3(ax14, -7.82, 25, 42, 120, [0.15 0.95 0.65], 'filled', 'MarkerEdgeColor','w', 'LineWidth',1.5);
scatter3(ax14, -7.82, 25, 4.0, 120, [1.0 0.22 0.35], 'filled', 'MarkerEdgeColor','w', 'LineWidth',1.5);

text(ax14, -22.5, 48, 45.2, {'\bf5 k\Omega Selected (Cyan):','Linear @ P_r = -7.82 dBm','V_1 = 0.826 V < 1.50 V'}, ...
    'Color',[0.82 0.98 1.0],'FontSize',10,'BackgroundColor',[0.04 0.14 0.22],'EdgeColor',[0.18 0.85 1.0],'Margin',5);
text(ax14, -13.0, 10, 15, {'\bf20 k\Omega Overload Cliff (Red):','Clips above -11.25 dBm!','Unclipped V_1 = 3.31 V > 1.50 V'}, ...
    'Color',[1.0 0.86 0.88],'FontSize',10,'BackgroundColor',[0.16 0.04 0.06],'EdgeColor',[0.95 0.28 0.40],'Margin',5);

lighting(ax14, 'gouraud'); camlight(ax14, 'headlight'); camlight(ax14, 'left');
view(ax14, -44, 24);
zlim(ax14, [0 48]);

xlabel(ax14, 'Received Optical Power P_r (dBm)', 'Color',TXT_PRI, 'FontWeight','bold', 'FontSize',12);
ylabel(ax14, 'Ambient Temperature T (°C)', 'Color',TXT_PRI, 'FontWeight','bold', 'FontSize',12);
zlabel(ax14, 'Effective Q-Factor (Capped at 42)', 'Color',TXT_PRI, 'FontWeight','bold', 'FontSize',12);
title(ax14, 'MATLAB R2021a 3D TIA Linearity Envelope — Why 5 k\Omega Beats 20 k\Omega at -7.82 dBm', ...
    'Color',TXT_PRI, 'FontSize',13.5, 'FontWeight','bold');
legend(ax14, {'OPA857 — 5 k\Omega Mode (Linear Safe)', 'OPA857 — 20 k\Omega Mode (Overload Cliff > -11.25 dBm)', ...
    'Nominal Rx Operating Line (-7.82 dBm)'}, 'TextColor',TXT_PRI, 'Color',[0.05 0.08 0.14], 'EdgeColor',GRID_C, 'Location','northwest');

exportgraphics(f14, fullfile(figDir, 'fig14_matlab3d_tia_thermal_envelope.png'), 'Resolution',300, 'BackgroundColor',BG_FIG);
copyfile(fullfile(figDir, 'fig14_matlab3d_tia_thermal_envelope.png'), fullfile(webFigDir, 'fig14_matlab3d_tia_thermal_envelope.png'));
close(f14);

%% =========================================================================
%  FIGURE 15: 3D OPTICAL PULSE EVOLUTION ALONG 1.0 KM OM3 FIBER (VCSEL vs LED)
%  =========================================================================
t_ns  = linspace(-14, 14, 180);  % ns relative to bit center (1 bit = 10 ns)
z_km  = linspace(0, 1.0, 28);    % km along OM3 fiber
[TTp, ZZp] = meshgrid(t_ns, z_km);

% Super-Gaussian NRZ pulse broadened along z by sqrt(t0^2 + (D*dlam*z)^2 + (tmod*z)^2)
P_vcsel = zeros(size(TTp));
P_led   = zeros(size(TTp));

for iz = 1:length(z_km)
    z = z_km(iz);
    % Attenuation factor along z
    atten = 10^(-params.fiber.alpha_dB_km * z / 10);

    % VCSEL effective RMS half-width
    sig_v = sqrt(2.6^2 + (0.059 * z)^2 + (0.22 * z)^2);
    % LED effective RMS half-width (massive 4.89 ns/km chromatic dispersion + 6 ns Tx edge!)
    sig_l = sqrt(3.6^2 + (4.89 * z)^2 + (0.29 * z)^2);

    P_vcsel(iz, :) = atten * exp(-0.5 * (t_ns / sig_v).^4);
    % LED spreads power into adjacent bits (energy conservation lowers peak & fills +/-5 ns slots)
    P_led(iz, :)   = atten * (3.6 / sig_l) * exp(-0.5 * (t_ns / sig_l).^2);
end

f15 = figure('Visible','off','Position',[60 60 1380 680],'Color',BG_FIG,'InvertHardcopy','off');
tl15 = tiledlayout(f15, 1, 2, 'TileSpacing','compact', 'Padding','loose');

ax15a = nexttile(tl15, 1);
wf1 = waterfall(ax15a, TTp, ZZp, P_vcsel);
set(wf1, 'FaceColor',[0.07 0.14 0.24], 'FaceAlpha',0.75, 'EdgeColor',[0.18 0.85 1.0], 'LineWidth',1.45);
hold(ax15a, 'on');
plot3(ax15a, [-5 -5], [0 1], [0 0], '--', 'Color',[0.15 0.92 0.65], 'LineWidth',1.6);
plot3(ax15a, [ 5  5], [0 1], [0 0], '--', 'Color',[0.15 0.92 0.65], 'LineWidth',1.6);
set(ax15a, 'Color',BG_AX, 'XColor',TXT_DIM, 'YColor',TXT_DIM, 'ZColor',TXT_DIM, 'GridColor',GRID_C, 'GridAlpha',0.55, 'FontName','Segoe UI', 'FontSize',10);
view(ax15a, -28, 30); grid(ax15a, 'on'); zlim(ax15a, [0 1.1]);
xlabel(ax15a, 'Time Offset (ns) [Bit Window = \pm5 ns]', 'Color',TXT_PRI, 'FontWeight','bold');
ylabel(ax15a, 'OM3 Fiber Distance z (km)', 'Color',TXT_PRI, 'FontWeight','bold');
zlabel(ax15a, 'Normalized Optical Pulse', 'Color',TXT_PRI, 'FontWeight','bold');
title(ax15a, 'Design B — VCSEL (\Delta\lambda = 0.6 nm): Pulse Stays Inside 10 ns Slot', 'Color',[0.30 0.92 1.0], 'FontSize',11.5, 'FontWeight','bold');

ax15b = nexttile(tl15, 2);
wf2 = waterfall(ax15b, TTp, ZZp, P_led);
set(wf2, 'FaceColor',[0.20 0.10 0.06], 'FaceAlpha',0.75, 'EdgeColor',[1.0 0.68 0.18], 'LineWidth',1.45);
hold(ax15b, 'on');
plot3(ax15b, [-5 -5], [0 1], [0 0], '--', 'Color',[1.0 0.30 0.35], 'LineWidth',1.6);
plot3(ax15b, [ 5  5], [0 1], [0 0], '--', 'Color',[1.0 0.30 0.35], 'LineWidth',1.6);
set(ax15b, 'Color',BG_AX, 'XColor',TXT_DIM, 'YColor',TXT_DIM, 'ZColor',TXT_DIM, 'GridColor',GRID_C, 'GridAlpha',0.55, 'FontName','Segoe UI', 'FontSize',10);
view(ax15b, -28, 30); grid(ax15b, 'on'); zlim(ax15b, [0 1.1]);
xlabel(ax15b, 'Time Offset (ns) [Spills Beyond \pm5 ns!]', 'Color',TXT_PRI, 'FontWeight','bold');
ylabel(ax15b, 'OM3 Fiber Distance z (km)', 'Color',TXT_PRI, 'FontWeight','bold');
zlabel(ax15b, 'Normalized Optical Pulse', 'Color',TXT_PRI, 'FontWeight','bold');
title(ax15b, 'Design A — LED (\Delta\lambda = 50 nm): Severe Chromatic Spill (ISI)', 'Color',[1.0 0.72 0.25], 'FontSize',11.5, 'FontWeight','bold');

sgtitle(f15, 'MATLAB R2021a 3D Waterfall — Chromatic & Modal Pulse Evolution Across 1.0 km OM3', ...
    'Color',TXT_PRI, 'FontSize',14, 'FontWeight','bold');

exportgraphics(f15, fullfile(figDir, 'fig15_matlab3d_pulse_evolution.png'), 'Resolution',300, 'BackgroundColor',BG_FIG);
copyfile(fullfile(figDir, 'fig15_matlab3d_pulse_evolution.png'), fullfile(webFigDir, 'fig15_matlab3d_pulse_evolution.png'));
close(f15);

fprintf('MATLAB_3D_SURFACES_DONE: fig12, fig13, fig14, fig15 exported at 300 DPI.\n');

%% Local Helper Function
function [Z, y_axis] = buildEyeDensity(sig, sps, nY, yMax)
    segLen = 2 * sps;
    nSeg = floor(length(sig) / sps) - 6;
    edgesY = linspace(-0.08*yMax, yMax*1.12, nY+1);
    y_axis = 0.5 * (edgesY(1:end-1) + edgesY(2:end));
    Z = zeros(nY, segLen);
    for k = 4:nSeg
        idx0 = (k-1)*sps + 1;
        seg  = sig(idx0 : idx0 + segLen - 1);
        for c = 1:segLen
            bi = find(seg(c) >= edgesY(1:end-1) & seg(c) < edgesY(2:end), 1);
            if ~isempty(bi), Z(bi, c) = Z(bi, c) + 1; end
        end
    end
    K = [1 2 1; 2 4 2; 1 2 1] / 16;
    Z = conv2(Z, K, 'same');
    Z = Z / max(Z(:));
end
