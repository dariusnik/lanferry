<p align="center">
  <img src="art/hero.png" alt="Lanferry on a PC with five devices around it and on a phone, and a paper boat carrying a document" width="100%">
</p>

<p align="center">
  <a href="https://github.com/dariusnik/lanferry/releases/latest/download/Lanferry.exe"><img src="art/t-windows.png" alt="Download Lanferry for Windows 10 and 11" width="32%"></a>
  <a href="https://github.com/dariusnik/lanferry/releases/latest/download/Lanferry.ipa"><img src="art/t-iphone.png" alt="Download Lanferry for iPhone, iOS 16 and later" width="32%"></a>
  <a href="https://github.com/dariusnik/lanferry/releases/latest/download/Lanferry.apk"><img src="art/t-android.png" alt="Download Lanferry for Android 11 and later" width="32%"></a>
</p>

Lanferry moves photos, videos, folders and text between your own devices, or to a friend. Pair two devices once by scanning a code, and from then on they find each other: on the same Wi-Fi, or with each of them in a different country.

<p align="center">
  <img src="art/harbor.svg" alt="Paper boats carry files between a PC, phones, a tablet, a laptop and a friend's device" width="100%">
</p>

## What you can do with it

<table>
<tr>
<td width="50%"><img src="art/f-drop.png" alt="Dropping files on one of two devices in Lanferry for Windows"><br><b>Drop it on a device</b><br>All your devices float around your PC. Drop files on one of them, or tick several and send to all of them at once.</td>
<td width="50%"><img src="art/f-tour.png" alt="Three stops of the welcome tour on a phone"><br><b>See what it can do in a minute</b><br>A paper boat takes you past everything the first time you open the app. Skip it, or watch it again later.</td>
</tr>
<tr>
<td width="50%"><img src="art/f-shelf.png" alt="The shelf in Lanferry for Windows"><br><b>Leave something on the shelf</b><br>Put files and notes on a shelf that all your devices see, even when the one they came from is off.</td>
<td width="50%"><img src="art/f-phone.png" alt="Scanning, signing and converting on an iPhone"><br><b>Scan, sign and convert</b><br>On iPhone, turn paper into a PDF, put your signature on it and send it. The Windows and iPhone apps also change photos, videos and PDFs into other formats.</td>
</tr>
<tr>
<td><img src="art/f-lock.png" alt="Choosing when a file goes and how long it stays"><br><b>Decide when it goes and how long it stays</b><br>Send now or tonight. Let a file disappear after a day, or lock it so that it only opens inside Lanferry.</td>
<td><img src="art/f-pair.png" alt="Both devices show the same number while pairing"><br><b>Know who is on the other side</b><br>Both screens show the same number when you pair. A friend's device never gets into your folders.</td>
</tr>
</table>

And also:

- Look into the folders of your PC from your phone, and copy what you need
- Copy on one device, paste on the other
- Send a file to someone without Lanferry: they open a link in their browser
- Print on the printer of your PC from your phone
- Send without any internet or router, over a private Wi-Fi
- Pick up a broken transfer where it stopped
- Save videos and music from the web on your PC, where you are allowed to

## Start in a minute

1. Download Lanferry on both devices.
2. On your PC, choose **Pair a device**. It shows a code.
3. Scan the code with Lanferry on your phone, and check that both show the same number.

Now drop a file on the water, or share it to Lanferry from any other app.

<details>
<summary><b>Windows: "Windows protected your PC"</b></summary>
<br>

Windows shows this for programs that it doesn't know yet. Choose **More info**, then **Run anyway**. There is nothing to install: `Lanferry.exe` is the whole app.
</details>

<details>
<summary><b>Android: installing the APK</b></summary>
<br>

Open the downloaded file. Android asks once whether your browser may install apps. Allow it, and choose **Install**.
</details>

<details>
<summary><b>iPhone: installing the IPA</b></summary>
<br>

Lanferry is not in the App Store. With [AltStore Classic](https://altstore.io) or [SideStore](https://sidestore.io) on your iPhone, open **[this page](https://dariusnik.github.io/lanferry/altstore/)** there and add Lanferry. New versions then arrive in the same place.

Or add this source by hand:

```
https://raw.githubusercontent.com/dariusnik/lanferry/main/altstore.json
```

Other sideloading apps, such as Sideloadly, take the IPA itself. All of them sign Lanferry with your own Apple account. With a free account that lasts 7 days, and AltStore and SideStore renew it for you.
</details>

## What happens to your files

- **They go straight to the other device.** If two networks don't allow that, a relay server passes the encrypted data on. It cannot read it and keeps nothing.
- **Everything is encrypted on the way**, and each device only talks to devices that you paired.
- **There is no account.** Lanferry doesn't ask for a name, an email address or a phone number.
- **Updates are signed.** Lanferry only installs a new version if its signature is right.
- **You see who tried.** The security log lists pairing attempts and devices that were turned away, and one button removes a lost phone from all your devices.

The [privacy policy](PRIVACY.md) says in full what stays on your devices and which servers Lanferry asks.

## Questions

**Is there a limit for the size of a file?**
No. The free space on the other device is the only one.

**Do both devices have to be on at the same time?**
To send, yes. If the other one is off, Lanferry sends as soon as it is back. Things on the shelf arrive from any of your devices that is on.

**Does it use my mobile data?**
When there is no Wi-Fi, yes. For big files, choose **Off mobile data**, and they wait until the phone is back on Wi-Fi.

**How do I get new versions?**
Lanferry tells you when there is one. What changed is in the [list of versions](https://github.com/dariusnik/lanferry/releases).

**Something doesn't work. What now?**
[Open an issue](https://github.com/dariusnik/lanferry/issues/new) and say which devices you use and what happened.

## What it is written in

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="art/lang-dark.png">
  <img src="art/lang-light.png" alt="Rust 58.4%, Swift 19.8%, Java 12.3%, Slint 7.1%, other 2.3%" width="100%">
</picture>

The part that sends and encrypts your files is Rust, the same on all three systems.
