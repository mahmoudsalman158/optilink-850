<div align="center">

<img src="docs/readme-banner.png" alt="OptiLink 850: 100 Mbps, 1 km, 850 nm Optical Fiber Communication System" width="100%" />

# OptiLink 850: 100 Mbps, 1 km, 850 nm Optical Fiber Communication System

*Department of Electronics & Electrical Communications Engineering, Faculty of Engineering, Zagazig University*  
**Authors:** Mahmoud Mohamed Ahmed Abd Rabbo Soliman &nbsp;·&nbsp; Ammar Yasser El-Sayed Abdallah  
**Supervised by:** Dr. Reem Hamada

[![Interactive Web Lab](https://img.shields.io/badge/INTERACTIVE%20WEB%20LAB-Open%20Live%20Site-0F294A?style=for-the-badge)](https://mahmoudsalman158.github.io/optilink-850/)
[![MATLAB & Simulink](https://img.shields.io/badge/MATLAB%20R2021a%20%26%20Simulink-Verified%20(ode14x)-0E7490?style=for-the-badge)](matlab/)
[![Final Report PDF](https://img.shields.io/badge/Technical%20Report-34%20Pages%20PDF-C81E4B?style=for-the-badge)](report/Optoelectronics_Final_Project_Report.pdf)
[![Presentation](https://img.shields.io/badge/Presentation-14%20Slides%20PPTX-D97706?style=for-the-badge)](presentation/Optoelectronics_Final_Project_Presentation.pptx)

</div>

---

## Project Overview

This repository contains the complete engineering design, analytical calculations, **MATLAB R2021a** time-domain / Monte Carlo engine, **Simulink (`ode14x`)** continuous-time link model, technical report, presentation slides, and interactive **3D Photonics Web Laboratory** for a short-reach digital optical fiber communication link (`100 Mbps`, `1.0 km`, `850 nm`, `OOK-NRZ`, `BER ≤ 10⁻⁹`).

**Live Interactive Lab:** **[https://mahmoudsalman158.github.io/optilink-850/](https://mahmoudsalman158.github.io/optilink-850/)**

### Continuous Full-Site 3D WebGL Rendering Architecture (12 Real-Time PBR / GLSL Passes)
The entire laboratory lives inside one persistent, scroll-guided 3D optical world (`PhotonicWorld3D.jsx` + `proceduralPBR.js`) implementing 12 live graphics techniques (individually toggleable from the on-screen `12-Pass PBR / GLSL` HUD plus a `3D Free-Inspect` orbit mode):
- **Procedural fBm Noise, Tangent-Space Sobel Normal Mapping, Roughness Maps & Ambient Occlusion** synthesized onto M6-tapped anodized optical breadboards and lathe-turned ST ferrules.
- **Soft PCF Directional Shadows (`2048×2048`), Backlit Subsurface Scattering (SSS)** on the fused-silica coupling ball lens and octagonal Silicon PIN crystal, **Real-Time Planar Reflections (`MeshReflectorMaterial`)**, and **Dual-Layer Voronoi Water Caustics**.
- **Schlick Fresnel Rim Lighting, Exponential Volumetric Fog + God-Ray Laser Cones, HDR Emissive Bloom, and ACES Filmic Tone Mapping.**

### Continuous Spatial Stations
1. **Launch Bench & 1.0 km Silica Core Fly-Through:** Camera starts in a macro 3/4 view of the VCSEL housing and SSS ball lens above a reflective caustic basin, dives inside the winding 1.0 km graded-index core (with live `VCSEL` coherent vs. `LED` 50 nm chromatic split), and emerges at the octagonal `OPF432` Silicon PIN detector.
2. **60 fps Concept Film Pavilion:** Featured 1080p 60 fps Stickman walkthrough with a calm screening host that waves goodbye during playback.
3. **Virtual OptiSystem Workbench & Chromatic Footrace:** 7-block IEEE optical CAD schematic, live `OM3 L` slider, 4 animated probes, and 60 fps `825/850/875 nm` Chromatic Dispersion Footrace.
4. **Live 3-Channel Oscilloscope & Real Simulink `.slx` Inspector:** Real-time Eye/Waveform with hover crosshair cursors, `BER(P_r)` cursor, `OSA`, `OPA857` `5 kΩ / 20 kΩ` overload (which pulses the entire 3D room crimson), and 5 interactive pins overlaid on our actual **Simulink 10.3** `.slx` model.
5. **MATLAB R2021a 3D Studio, Decision Matrix & Deliverables:** Four native 300-DPI MATLAB 3D renders (`fig12` to `fig15`), orbitable Plotly WebGL surfaces, expandable Dec 2026 BOM, and 5 verified project downloads.

---

## Native MATLAB R2021a 3D Analysis Highlights

| 3D TIA Linearity Envelope (`5 kΩ` vs `20 kΩ` Cliff) | 3D Optical Pulse Evolution Waterfall (`0 → 1.0 km`) |
| :---: | :---: |
| <img src="matlab/figures/fig14_matlab3d_tia_thermal_envelope.png" alt="MATLAB 3D TIA Linearity Envelope" width="100%" /> | <img src="matlab/figures/fig15_matlab3d_pulse_evolution.png" alt="MATLAB 3D Pulse Evolution Waterfall" width="100%" /> |

---

## End-to-End System Architecture

```mermaid
flowchart LR
    A["PRBS Source<br/>100 Mbps OOK-NRZ"] --> B["SY88922V Driver<br/>I_bias 3.2 mA · I_mod 7.6 mA"]
    B --> C["OPV314YAT VCSEL<br/>850 nm · -2.22 dBm · ER 10 dB"]
    C -.->|"Back Monitor PD (APC)"| B
    C ==>|"Optical 850 nm"| D["1.0 km Corning OM3 MMF<br/>+ 2x ST + 2x Splices (5.60 dB Loss)"]
    D ==>|"-7.82 dBm (165.3 uW)"| E["OPF432 Si PIN PD<br/>R=0.55 A/W · C_T=1.5 pF"]
    N["Noise Variances<br/>Thermal + TIA + Shot + RIN"] -.-> E
    E -->|"I_1 = 165.3 uA"| F["TI OPA857 TIA<br/>5 kOhm (125 MHz) · V_1 = 826 mV"]
    F --> G["75 MHz 4th-Order Bessel LPF<br/>+ MAX3969 + TLV3501"]
    G --> H["Recovered Digital Output<br/>BER << 10^-9 · 0 Errors"]
```

---

## Three-Way Quantitative Verification (Theory vs. MATLAB vs. Simulink)

| Metric (Design B: VCSEL, 5 kΩ TIA) | Analytical Theory | MATLAB R2021a Engine | Simulink `.slx` (`ode14x`) | Discrepancy |
| :--- | :---: | :---: | :---: | :---: |
| **Transmitted Avg. Optical Power (`P_t`)** | `-2.22 dBm` | `-2.22 dBm` | `-2.22 dBm` | `0.00 dB` Exact |
| **Total Channel Loss (`L_tot`)** | `5.60 dB` | `5.60 dB` | `5.60 dB` | `0.00 dB` Exact |
| **Received Avg. Optical Power (`P_r`)** | `-7.82 dBm` | `-7.82 dBm` | `-7.82 dBm` | `0.00 dB` Exact |
| **Peak Filtered TIA Voltage (`V₁`)** | `826.3 mV` | `817.7 mV` | `833.5 mV` | `< 1.0%` |
| **Q-Factor @ Near Sensitivity (`-35.5 dBm`)** | `7.60` | `7.28` | `7.42` | `< 0.18 dB` |
| **Receiver Sensitivity (`BER = 10⁻⁹`)** | **`-36.53 dBm`** | **`-36.56 dBm`** | `≈ -36.5 dBm` | **`0.03 dB` Match** |
| **Optical Power Margin (`M`)** | **`+28.71 dB`** | **`+28.74 dB`** | **`+28.7 dB`** | **PASS** |
| **Direct Bit Errors @ Operating Point** | `0` | `0 / 4,072 bits` | `0 / 2,018 bits` | **Error-Free** |

### Comparative Design Tradeoff: Design A (LED) vs. Design B (VCSEL)

| Evaluation Criterion | Design A: LED (`OPF372A`, `20 kΩ`) | Design B: VCSEL (`OPV314YAT`, `5 kΩ`) |
| :--- | :---: | :---: |
| **System Rise Time / `-3 dB` Bandwidth** | `8.71 ns` / `40.19 MHz` **(FAIL)** | **`3.50 ns` / `99.87 MHz` (PASS)** |
| **Chromatic Dispersion @ 1 km (`850 nm`)** | `4.89 ns` (`Δλ = 50 nm`) | **`0.059 ns`** (`Δλ = 0.6 nm`) |
| **BER @ 1 km Operating Point** | Irreducible ISI Floor `1.35 × 10⁻⁸` **(FAIL)** | **`≪ 10⁻⁵⁰` · `0` Errors (PASS)** |
| **Total Power Consumption (Tx + Rx)** | `405.2 mW` | **`289.7 mW` (`-28.5%` lower)** |
| **Total Prototype BOM (Dec 2026, USD)** | `$387.23 USD` | **`$426.60 USD` (`+$39.37` / `+10.2%`)** |

---

## Repository Structure

```text
optilink-850/
├── README.md                                            # Project documentation & verification summary
├── .github/workflows/deploy.yml                         # Automated Vite build -> GitHub Pages deployment
├── website/                                             # Interactive 3D Photonics Web Lab (Vite + React + Three.js + Plotly + React Flow)
├── matlab/                                              # MATLAB R2021a scripts, Simulink .slx model, 300-DPI figures & JSON/CSV outputs
├── data-pipeline/export_3d_data.py                      # Python 3D surface exporter calibrated to MATLAB results
├── report/                                              # Zagazig University formatted final report (PDF & DOCX)
├── presentation/                                        # 14-slide technical presentation (PPTX)
└── optisystem/OptiSystem_Setup_Blueprint.md             # 1:1 calibrated OptiSystem verification reference
```

---

## Running Locally

```bash
# Interactive Web Laboratory
cd website
npm install
npm run dev
```

```matlab
% MATLAB R2021a, 3D Surfaces & Simulink Verification
cd matlab
run_all_analysis
generate_matlab_3d_surfaces
open_system('optical_link_100Mbps_850nm.slx')
```
