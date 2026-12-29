import type { Metadata } from "next";
import { base } from "@/data/site";
import CardPop from "@/components/CardPop";
import { AndroidSteps, IphoneSteps } from "@/components/InstallSteps";
export const metadata: Metadata = { title: "Install the app" };

export default function Install() {
  return (
    <>
      <h1 className="title">Install the app</h1>
      <p className="center not-in-app"><a className="btn gold" href={`${base}/download/Spirit-Liberation-Church.apk`} download>Download for Android (APK)</a></p>
      <div className="cards compact">
        <CardPop icon="people" title="iPhone & iPad" summary="Safari, Share, Add to Home Screen.">
          <IphoneSteps />
        </CardPop>
        <CardPop icon="globe" title="Android" summary="Chrome, Install app.">
          <AndroidSteps />
        </CardPop>
        <CardPop icon="book" title="What you get" summary="Church in your pocket.">
          <p className="just">The church icon on your home screen, full-screen reading, the Bible that works without internet once opened, live service reminders and the latest sermons. It is free and takes a few seconds.</p>
        </CardPop>
      </div>
    </>
  );
}
