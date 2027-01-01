# Privacy policy for Lanferry

Effective January 1, 2027. This policy covers the Lanferry apps for Windows, Android and iPhone, and the web page that opens when someone without Lanferry follows a link from it. Lanferry is made by [dariusnik](https://github.com/dariusnik).

## In short

- There is no account, and Lanferry has no ads, analytics or crash reports.
- The maker of Lanferry runs no server that your files, notes or contacts go to, and receives none of them.
- Your files go to the devices and people you choose, and are encrypted on the way.
- To find each other, devices use a few servers of other companies. Those see an internet address (IP address), as with any website. They are listed below.

## What you send

Files, photos, videos, scans, signed documents, notes and clipboard contents go only where you send them, or to your own paired devices when you use the shelf or the shared clipboard, or look into a folder that you opened to them.

They go straight from one device to the other where the networks allow it. Where they don't, a relay server passes the encrypted data on. It cannot read it.

The receiving device keeps what it gets until someone deletes it there. You can have a file delete itself after a time you choose, up to 30 days. This works inside Lanferry, and cannot undo a copy that someone made.

## What paired devices tell each other

Devices that you paired see each other's name, kind of device and system version, the picture you chose, if any, whether the device can be reached, and its country. They also see the internet and network addresses that they use to connect.

The country is shown as a small flag. This is on at first. Turn it off in the settings, and Lanferry neither looks it up nor tells it to anyone.

## What stays on your device

Lanferry keeps these only on the device itself, so that it can work and show them to you:

| What | How long |
|---|---|
| The device's own secret key, kept with the protection of Windows, Android or iOS | Until you remove Lanferry's data |
| Paired and blocked devices, and your settings | Until you remove them |
| History: name, size, time, place on the device and the other device of each transfer, and the text of notes you sent or got | The newest 2,000 entries, or until you clear it |
| Statistics: how much was moved, when, of what kind and with which device | Until you reset them. The details by time go back about 400 days at most |
| Security log: who tried to pair or was turned away | The newest 200 entries, or until you clear it |
| The shelf, which each of your own devices has a copy of | Until you take things off it |

## Servers that Lanferry asks

Each of these sees the IP address of your device and the time. None of them gets your name, your files or a list of your devices from Lanferry.

| Who | What for | When |
|---|---|---|
| [number 0](https://www.iroh.computer/legal), the makers of iroh | Their address book holds the device's public key and the relay it uses, so that paired devices can find it. Their relays help devices connect, and pass on encrypted data | While Lanferry is connected to the internet |
| [Cloudflare](https://www.cloudflare.com/privacypolicy/) | Says which country the internet address belongs to. Lanferry keeps only the country | When the network changes and about once an hour, unless you turned the flag off. Also when you start the connection check |
| [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) | New versions of Lanferry | Regularly while Lanferry runs, and when you look for updates |
| Cloudflare and [Google](https://policies.google.com/privacy) | Tell a device its own public address, so that a browser can connect to it directly | When you share a link with someone who doesn't have Lanferry |

These companies handle what they see under their own policies.

## Links for people without Lanferry

When you share a link, the other person's browser loads a page from GitHub, and may ask Cloudflare and Google for its own public address. GitHub, Cloudflare and Google see that person's IP address. The files then go between your device and that browser, encrypted. The secret part of the link is not sent to any of these servers.

Anyone who has the link can get the files until the page closes, so share it only with the person it is for.

## Saving videos on Windows

If you use this, Lanferry first downloads the programs it needs (yt-dlp, FFmpeg and Deno) from GitHub, and later looks there for newer ones. The website of the video then sees your IP address and which video you asked for.

## What Lanferry may use on your device

Lanferry uses the camera to scan codes and documents, and your photos and files when you choose them. Android 11 and 12 only let an app connect to nearby Wi-Fi with the location permission. Lanferry uses it for that, and does not read where you are.

## Your choices

- Clear the history, statistics and security log in the app at any time.
- Remove or block a device. If a device of your own is lost, mark it as lost: your other devices forget it, and it deletes its locked files the next time it reaches one of them.
- On Android, removing the app also removes its data. On iPhone it does too, except that iOS may keep the device's secret key in its keychain.
- On Windows, quit Lanferry, delete `Lanferry.exe`, and delete the folder `%APPDATA%\Hop` with its data. Files you received stay where they were saved.

The maker of Lanferry has none of this data, and so cannot look it up, change it or delete it for you.

## Changes and questions

If this policy changes, the new text appears on this page with a new date, and the [earlier versions](https://github.com/dariusnik/lanferry/commits/main/PRIVACY.md) stay readable.

For questions, [open an issue](https://github.com/dariusnik/lanferry/issues/new). Issues are public, so please leave personal details out.
