# GLysis2

GLysis2 is a Windows program for gamma-ray spectrometry with high-purity germanium (HPGe) detectors. It reads Canberra Genie 2000 `.CNF` files and ORTEC `.CHN`, `.SPE` and `.SPC` files directly without vendor software, fits the peaks, identifies the nuclides, and reports each activity with its standard uncertainty, decision threshold and detection limit according to ISO 11929:2010 and the GUM (JCGM 100:2008). Every analysis writes a SHA-256 hash-chained audit trail and a self-contained `.gl2` file.

This repository hosts the public Windows installer releases, documentation, example files, and the [download page](https://luttegu.github.io/GLysis2-Release/). It does not hold the source code.

## Download and verification

Download the latest installer from [Releases](../../releases) or from the [download page](https://luttegu.github.io/GLysis2-Release/).

Requirements:
- 64-bit Windows (no administrator rights needed).
- Internet access at the first start, to download the DDEP decay data from `www.lnhb.fr`.

Before running the installer, verify its SHA-256 digest against the value published in the release notes (in PowerShell):

```powershell
Get-FileHash GLysis2_General_2026.12.22.3_Setup.exe
```

Windows may display an unknown-publisher warning because the installer is not code-signed.

## Documentation and tutorial

- [Download page](https://luttegu.github.io/GLysis2-Release/): installer link, SHA-256 checksum, and interactive soil sample spectrum preview.
- **Quick Start** (`GLysis2_Quick_Start.pdf`, 4 pages): first analysis from installation to exported results.
- **Technical Manual** (`GLysis2_Manual.pdf`, 145 pages): every tab, mathematical methods, uncertainty budgets, and file formats.
- [Tutorial](https://luttegu.github.io/GLysis2-Release/tutorial.html): a soil sample analysed tab by tab with screenshots and results.
- **Example files** (`GLysis2_SoilA_example.zip`): sample spectrum, background spectrum, and efficiency table used in the tutorial (data from the NKS GammaAI 2025 seminar).

## Licence

Full use is free of charge with a licence tied to your computer. Open **Help > Licence** in GLysis2, press **Copy Licence Request**, and send the request by e-mail using the contact link on the [download page](https://luttegu.github.io/GLysis2-Release/#download). The author issues the licence file free of charge.

Without a licence, GLysis2 runs in restricted mode: 10 different spectra per day, on-screen viewing only (results cannot be saved, exported, copied, or captured on screen).

## Nuclear data and trademarks

Decay data come mainly from the Decay Data Evaluation Project (DDEP), coordinated by LNE-LNHB (*Table of Radionuclides*, Monographie BIPM-5), supplemented by IAEA Nuclear Data Section and ENSDF (NNDC) evaluations for nuclides not evaluated by the DDEP. These organisations are not connected with GLysis2 and do not endorse it.

The installer does not bundle DDEP decay data. At the first start, GLysis2 asks to download them from `www.lnhb.fr` (also available later under **Analysis > Download DDEP Decay Data...**). Third-party software notices and nuclear data credits are installed in the `licences` folder of the program.

Genie 2000, GammaVision, and Maestro are products and trademarks of their respective owners, who are not connected with GLysis2.

## Terms of use and disclaimer

Use of GLysis2 is governed by the terms shown at the first start and available at any time under **Help > Terms of Use and Disclaimer**. GLysis2 is a tool for trained personnel and comes without warranty. Validate it for your own use before relying on its results. It is not certified or accredited.

Copyright © 2026 G. Lutter. All rights reserved.
