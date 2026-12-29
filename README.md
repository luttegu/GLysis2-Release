# GLysis2

GLysis2 is a Windows program for gamma-ray spectrometry with high-purity germanium (HPGe) detectors. It reads Canberra Genie 2000 `.CNF` files and ORTEC `.CHN`, `.SPE` and `.SPC` files directly without vendor software, fits the peaks, identifies the nuclides, and reports each activity with its standard uncertainty, decision threshold and detection limit according to **ISO 11929:2010** and the **GUM (JCGM 100:2008)**.

This repository hosts the public Windows installer releases, documentation, example files, and the [download page](https://luttegu.github.io/GLysis2-Release/). It does not hold the source code.

## Key Features

- **Direct spectrum import & export:** Reads Canberra `.CNF` and ORTEC `.CHN`, `.SPE`, `.SPC` files without vendor software, and writes peaks back as `.CNF` or `.SPE`.
- **Peak search & fitting:** Mariscotti peak search, Poisson maximum-likelihood region fits with per-spectrum shape calibration, and second-pass recovery of missed lines.
- **Metrological results:** ISO 11929:2010 decision threshold, detection limit and coverage interval; GUM uncertainty budgets with line-to-line correlations; optional Monte Carlo check (GUM Supplements 1 & 2).
- **Traceability & integrity:**
  - Optional SHA-256 hash-chained session audit trail (active by default in General mode; toggleable in **Edit > Preferences**).
  - Closed exports signed by default with a dedicated laboratory Ed25519 keypair (`<name>_signature.json`), verifiable in Tab 10 (**Verify Signed Export...**) or with `verify_export_signature.py` to detect edits, replacement, and tail truncation.
  - Self-contained `.gl2` analysis files that open on another computer.
- **Verified updates:** Automatic update checks from GitHub Releases with fail-closed SHA-256 verification before downloading.

## Download and Verification

Download the latest release (**GLysis2 `2026.12.29`**) from [Releases](../../releases/latest) or from the [download page](https://luttegu.github.io/GLysis2-Release/).

Requirements:
- 64-bit Windows (no administrator rights needed).
- Internet access at the first start to download the DDEP decay data from `www.lnhb.fr`.

Before running the installer, verify its SHA-256 digest against the value published in the release notes (in PowerShell):

```powershell
Get-FileHash GLysis2_General_2026.12.29_Setup.exe
```

Expected SHA-256 for `GLysis2_General_2026.12.29_Setup.exe`:

```
fa8e3e319e2c11e00761583d5895ec4a18bf2c068378b83471d271407539c437
```

Windows SmartScreen may display an unknown-publisher warning because the installer is not code-signed.

## Documentation and Tutorial

- [Download page](https://luttegu.github.io/GLysis2-Release/): installer link, SHA-256 checksum, and interactive soil sample spectrum preview.
- **Quick Start** (`GLysis2_Quick_Start.pdf`, 4 pages): first analysis from installation to exported results.
- **Technical Manual** (`GLysis2_Manual.pdf`, 147 pages): every tab, mathematical methods, uncertainty budgets, and file formats.
- [Tutorial](https://luttegu.github.io/GLysis2-Release/tutorial.html): a soil sample analysed tab by tab with screenshots and results.
- **Example files** (`GLysis2_SoilA_example.zip`): sample spectrum, background spectrum, efficiency table, 50-nuclide EFFTRAN TCS table, and completed analysis (data from the NKS GammaAI 2025 seminar).

## Reporting Bugs and Mistakes

Found a bug, calculation mistake, or documentation error?
- Use **Help > Report a Bug or Mistake...** inside GLysis2 (sanitizes usernames and network paths automatically), or
- [Open an issue on GitHub](https://github.com/luttegu/GLysis2-Release/issues/new/choose).

*Public repository: do not post confidential sample data or laboratory-internal issues publicly.*

## Licence

Full use is free of charge with a licence tied to your computer. Open **Help > Licence** in GLysis2, press **Copy Licence Request**, and send the request by e-mail using the contact link on the [download page](https://luttegu.github.io/GLysis2-Release/#download) (`support.glysis2@gmail.com`). The author issues the licence file free of charge.

Without a licence, GLysis2 runs in restricted mode: 10 different spectra per day, on-screen viewing only (results cannot be saved, exported, copied, or captured on screen).

## Third-Party Licences (LGPL-3.0) and Nuclear Data

GLysis2 uses **Qt 6.12.1** and **PySide6 6.12.1** under the GNU Lesser General Public License v3.0 (LGPL-3.0). Full licence texts (including `LGPL-3.0.txt` and `GPL-3.0.txt`) and third-party notices are included in the installed `licences` folder. Corresponding source code:
- Qt 6.12.1: https://download.qt.io/official_releases/qt/6.12/6.12.1/single/
- PySide6 6.12.1: https://download.qt.io/official_releases/QtForPython/pyside6/PySide6-6.12.1-src/

Decay data come mainly from the Decay Data Evaluation Project (DDEP), coordinated by LNE-LNHB (*Table of Radionuclides*, Monographie BIPM-5), supplemented by IAEA Nuclear Data Section and ENSDF (NNDC) evaluations for nuclides not evaluated by the DDEP. The installer does not bundle DDEP decay data; at first start, GLysis2 asks to download them from `www.lnhb.fr` (also available under **Analysis > Download DDEP Decay Data...**).

Genie 2000, GammaVision, and Maestro are products and trademarks of their respective owners, who are not connected with GLysis2.

## Privacy (GDPR)

Licence requests provide your name, e-mail address, organisation, Windows username, computer name, and hashed machine code. The author keeps this information together with licence issue and expiry dates solely to issue and manage GLysis2 licences, and never shares or sells it. You may request access, correction, or deletion of your data at any time by e-mailing `support.glysis2@gmail.com`.

## Terms of Use and Disclaimer

Use of GLysis2 is governed by the terms shown at the first start (`2026-12-29`) and available at any time under **Help > Terms of Use and Disclaimer**. GLysis2 is a tool for trained personnel and comes without warranty. Validate it for your own use before relying on its results. It is not certified or accredited.

Copyright © 2026 G. Lutter. All rights reserved.
