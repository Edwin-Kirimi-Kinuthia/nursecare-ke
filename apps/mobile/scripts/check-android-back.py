"""Regression checks using Android system back on a disposable emulator.

Called by check-android-startup.py after installing the signed release APK.
Only visits public service pages; does not book care or modify server data.
"""
import re
import time
import xml.etree.ElementTree as ET


def check_back_navigation(adb, out, package):
    def dump():
        adb("shell", "uiautomator", "dump", "/sdcard/carebora-back.xml", check=False)
        return adb("shell", "cat", "/sdcard/carebora-back.xml").stdout

    def wait_for(label):
        deadline = time.monotonic() + 30
        while time.monotonic() < deadline:
            xml = dump()
            if any(label in (n.get("text"), n.get("content-desc")) for n in ET.fromstring(xml).iter("node")):
                return xml
            time.sleep(1)
        raise RuntimeError(f"Expected screen/control did not appear: {label}")

    def tap(label):
        xml = wait_for(label)
        for node in ET.fromstring(xml).iter("node"):
            if label in (node.get("text"), node.get("content-desc")):
                x1, y1, x2, y2 = map(int, re.findall(r"\d+", node.attrib["bounds"]))
                adb("shell", "input", "tap", str((x1+x2)//2), str((y1+y2)//2))
                return

    def foreground():
        activity = adb("shell", "dumpsys", "activity", "activities").stdout
        return any(package.encode() in line for line in activity.splitlines()
                   if b"topResumedActivity" in line or b"mResumedActivity" in line)

    def system_back(mode):
        if mode == "button":
            adb("shell", "input", "keyevent", "KEYCODE_BACK")
        else:
            size = adb("shell", "wm", "size").stdout.decode()
            width, height = map(int, re.findall(r"(\d+)x(\d+)", size)[-1])
            adb("shell", "input", "swipe", "1", str(height//2), str(width//2), str(height//2), "400")
        time.sleep(2)

    for mode in ("button", "gesture"):
        overlay = "threebutton" if mode == "button" else "gestural"
        adb("shell", "cmd", "overlay", "enable-exclusive", "--category", f"com.android.internal.systemui.navbar.{overlay}")
        time.sleep(2)
        nav_mode = adb("shell", "settings", "get", "secure", "navigation_mode").stdout.strip()
        if nav_mode != (b"0" if mode == "button" else b"2"):
            raise RuntimeError(f"Could not enable Android navigation mode {mode}: {nav_mode!r}")
        adb("shell", "am", "force-stop", package)
        adb("shell", "am", "start", "-W", "-n", f"{package}/.MainActivity")
        wait_for("Our services")
        tap("Open menu")
        tap("Find providers")
        wait_for("Find your provider")
        tap("Open menu")
        tap("Pharmacy")
        wait_for("Search medication")
        (out / f"{mode}-pharmacy.xml").write_bytes(dump())
        system_back(mode)
        xml = wait_for("Find your provider")
        assert foreground(), f"{mode}: app exited instead of returning to consultations"
        (out / f"{mode}-consultations.xml").write_bytes(xml)
        system_back(mode)
        xml = wait_for("Our services")
        assert foreground(), f"{mode}: app exited instead of returning home"
        (out / f"{mode}-home.xml").write_bytes(xml)
        system_back(mode)
        assert not foreground(), f"{mode}: back at the first home screen should exit"
        print(f"PASS: {mode}: Home → consultations → pharmacy → consultations → Home → exit")
