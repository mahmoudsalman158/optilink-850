# OptiSystem Cross-Verification Blueprint (Optional Add-On)

**Project:** Design, Simulation, and Performance Analysis of a 100 Mbps, 1 km, 850 nm Optical Fiber Communication System  
**Course:** Optoelectronics — Department of Electronics & Electrical Communications Engineering, Faculty of Engineering, Zagazig University  
**Purpose:** Exact block-by-block OptiSystem layout and parameter table calibrated 1:1 to our verified component datasheets (`OPV314YAT`, `OPF372A`, `Corning ClearCurve OM3`, `OPF432`, `OPA857`, `MAX3969`) and our MATLAB/Simulink models.

---

## 1. Obtaining Official OptiSystem Evaluation (30-Day Trial)

Because Optiwave distributes OptiSystem through a gated account portal with security verification and hardware-bound evaluation keys:

1. Register an academic account in your browser at `https://optiwave.com/?evaluations` (using your Zagazig University email if available).
2. Download and install **OptiSystem** (Windows 64-bit).
3. Run the installed License Utility to generate your machine `.C2V` fingerprint file, send it to `evaluation@optiwave.com` as instructed by Optiwave, and apply the returned `.V2C` license key.
4. Once activated, follow Sections 2–4 below (~15 minutes) to reproduce both **Design B (VCSEL)** and **Design A (LED)** and capture screenshots for cross-verification.

---

## 2. Global Simulation Parameters (`Layout Parameters`)

Double-click anywhere on the blank OptiSystem layout canvas to set global parameters:

| Parameter | Value | Justification |
| :--- | :--- | :--- |
| **Bit rate** | `100e6` bit/s (`100 Mbps`) | Baseline system specification |
| **Time window** | `4.096e-5` s | Matches 4096 bits (`Sequence length = 4096`) |
| **Sequence length** | `4096` bits | Sufficient PRBS patterns for accurate eye & Q-factor |
| **Samples per bit** | `64` (or `16` minimum) | Resolves 90 ps VCSEL edges cleanly |
| **Guard bits** | `12` | Discards initial filter transient |
| **Temperature** | `300` K (`26.85 °C`) | Nominal ambient operating point |

---

## 3. Exact Component Library & Parameter Map

### A. Design B — Primary Selected Link (850 nm VCSEL, `OPV314YAT` + `OPF432` + `OPA857` @ 5 kΩ)

Build the signal chain left-to-right using these exact OptiSystem Library components:

| Order | OptiSystem Library Path & Component | Exact Parameters to Set | Datasheet Reference |
| :---: | :--- | :--- | :--- |
| 1 | `Transmitters Library → Bit Sequence Generators → Pseudo-Random Bit Sequence Generator` | Bit rate = `Bit rate` (`100 Mbps`), Operation mode = `Order`, Order = `11` (`PRBS-11`) | Standard NRZ test pattern |
| 2 | `Transmitters Library → Pulse Generators → Electrical → NRZ Pulse Generator` | Amplitude = `1 a.u.`, Bias = `0`, Rise time = `0.015 bit` (`0.15 ns`), Fall time = `0.015 bit` | `SY88922V` + `OPV314YAT` combined edge (`0.17 ns`) |
| 3 | `Transmitters Library → Optical Sources → Laser Measured` *(or `CW Laser` + `Mach-Zehnder Modulator` / `Directly Modulated Laser`)* | **Easier exact match:** `CW Laser` (`Wavelength = 850 nm`, `Power = -2.22 dBm`, `Linewidth = 0.6 nm` / `RIN = -130 dB/Hz`) → `Mach-Zehnder Modulator` (`Extinction ratio = 10 dB`) **OR** `VCSEL Laser` (`Wavelength = 850 nm`, `Bias = 3.2 mA`, `Mod = 7.6 mA`, `Avg Coupled Power = -2.22 dBm`, `RIN = -130 dB/Hz`) | `TT Electronics OPV314YAT` (`0.60 mW` min coupled into 50/125 µm) |
| 4 | `Passives Library → Optical → Attenuators → Optical Attenuator` *(Connector + Splice + Aging Lump)* | Attenuation = `3.30 dB` (`2 × 0.50 dB` ST connectors + `2 × 0.15 dB` splices + `2.00 dB` aging/alignment allowance) | Channel passive losses |
| 5 | `Optical Fibers Library → Measured-Index Multimode Fiber` *(or `Parabolic-Index Multimode Fiber`)* | Length = `1.0 km`, Core radius = `25 µm` (`50/125 µm`), NA = `0.20`, Attenuation = `2.30 dB/km` @ `850 nm`, Dispersion = `-97.8 ps/(nm·km)` (or `EMB = 2000 MHz·km`) | `Corning ClearCurve OM3` |
| 6 | `Receivers Library → Photodetectors → PIN Photodetector` | Responsivity = `0.55 A/W`, Dark current = `0.1 nA`, Thermal noise = **Enabled** (`Thermal power density = 4*kB*T/Rf + S_amp = 4.15e-24 A²/Hz` equivalent to `2.04 pA/√Hz` for 5 kΩ `OPA857`, OR set `Load resistance = 5000 Ohm` + `Noise figure / excess noise` matching `16.6 nA_rms` over `66.2 MHz`), Shot noise = **Enabled** | `TT Electronics OPF432` + `TI OPA857` (5 kΩ mode) |
| 7 | `Filters Library → Electrical → Low Pass Bessel Filter` | Cutoff frequency = `0.75 * Bit rate` (`75 MHz`), Order = `4`, Insertion loss = `0 dB` | Post-detection 4th-order Bessel LPF |
| 8 | `Receivers Library → Regenerators → 3R Regenerator` | Connects filtered signal + reference bits to BER Analyzer | Clock & data recovery / decision stage |
| 9 | **Visualizers (Place at interfaces):** | • `Optical Power Meter` after Block 3 (expect `-2.22 dBm`) and after Block 5 (expect `-7.82 dBm`)<br>• `Optical Spectrum Analyzer` after Block 3 (center `850 nm`)<br>• `Oscilloscope Visualizer` after Block 2 (Tx NRZ) and after Block 7 (Filtered Rx)<br>• `BER Analyzer` connected to PRBS (port 1), NRZ (port 2), and Bessel LPF output (port 3) | Task 8 required evidence |

### B. Design A — Alternative LED Link (`OPF372A` + `OPF432` + `OPA857` @ 20 kΩ)

Duplicate the Design B layout tab and change ONLY these 4 parameters:
1. **Optical Source:** Replace VCSEL with `LED` (`Wavelength = 850 nm`, `Average Power = -18.25 dBm`, `Spectral Width (FWHM) = 50 nm`, `Rise time = 6.0 ns`, `Extinction Ratio = 15 dB`).
2. **Fiber Launch:** Overfilled launch (`OFL = 1500 MHz·km`, `D = -97.8 ps/(nm·km)` → produces `4.89 ns` chromatic dispersion broadening!).
3. **PIN/TIA Thermal Noise:** Change effective feedback resistor from `5 kΩ` to `20 kΩ` (`Total input-referred noise PSD = 1.67e-24 A²/Hz`, i.e., `1.29 pA/√Hz`).
4. **Expected Observation:** The `BER Analyzer` eye diagram will clearly show severe **ISI horizontal & vertical eye closure (~2.2 dB penalty)** and an irreducible error floor above `10⁻⁹` unless driver peaking/equalization is enabled — exactly matching our MATLAB result (`Fig. 5` and `Fig. 8c`)!

---

## 4. Parameter Sweep Setup (BER vs. Received Optical Power Curve)

To generate the OptiSystem **BER vs. Received Optical Power** plot matching `Fig. 5`:
1. Insert a second `Optical Attenuator` right before the PIN Photodiode (`Sweep_Attenuator`).
2. Click **Sweep** mode on `Sweep_Attenuator → Attenuation` from `0 dB` to `36 dB` in `19` linear steps (`2 dB` per step, sweeping $P_r$ from `-7.8 dBm` down to `-43.8 dBm`).
3. Run the calculation (`F5`), then open **Report → Optisystem 2D Graph** plotting `BER Analyzer → Min. Log of BER` (Y-axis) vs. `Optical Power Meter (Rx) → Total Power (dBm)` (X-axis).

---

## 5. Expected Cross-Verification Targets (Theory vs. MATLAB vs. Simulink vs. OptiSystem)

| Metric | Analytical Theory | MATLAB Engine | Simulink (`.slx`) | Expected OptiSystem Range |
| :--- | :---: | :---: | :---: | :---: |
| **Transmitted Avg. Power ($P_t$)** | `-2.22 dBm` | `-2.22 dBm` | `-2.22 dBm` | `-2.22 ± 0.05 dBm` |
| **Total Channel Loss ($L_{\text{tot}}$)** | `5.60 dB` | `5.60 dB` | `5.60 dB` | `5.60 dB` |
| **Received Avg. Power ($P_r$)** | `-7.82 dBm` | `-7.82 dBm` | `-7.82 dBm` | `-7.82 ± 0.10 dBm` |
| **VCSEL Rx Sensitivity ($\text{BER} = 10^{-9}$)** | `-36.53 dBm` | `-36.56 dBm` | `-36.5 dBm` | `-35.8` to `-36.8 dBm` |
| **Optical Power Margin ($M$)** | `+28.71 dB` | `+28.74 dB` | `+28.7 dB` | `+28.0` to `+29.0 dB` |
| **Design B System Rise Time ($t_{r,\text{sys}}$)** | `3.50 ns` | `4.38 ns` *(ch)* | `~4.4 ns` | `3.5 – 4.6 ns` |
| **Design A (LED) Status @ 1 km** | Fails (`8.71 ns`) | ISI floor `1.4×10⁻⁸` | — | Closed eye / BER floor `> 10⁻⁹` |

> **Tip for the Presentation:** Once you run OptiSystem on your machine, export the layout screenshot and the `BER Analyzer` eye diagram PNG and drop them straight into Section 9 of the Word report alongside the existing MATLAB & Simulink results for a complete **four-way verification (Theory + MATLAB + Simulink + OptiSystem)**!
