import { useEffect, useState, type MouseEvent } from "react";

import { track } from "@/analytics/track";
import badge from "@/assets/app-store-badge.svg";
import playBadgeEn from "@/assets/google-play-badge-en.png";
import playBadgeUk from "@/assets/google-play-badge-uk.png";
import { AndroidIcon, Spinner } from "@/components/icons";
import { useI18n } from "@/hooks/use-i18n";
import { useSiteData } from "@/hooks/use-site-data";
import type { Lang } from "@/types/lang";

const PREPARING_MS = 4000;

type Tone = "hero" | "page";
type Placement = "hero" | "download" | "sticky";

const base =
  "btn-lift inline-flex items-center rounded-xl border-2 border-transparent font-semibold leading-[1.15] no-underline";

const androidToneClass: Record<Tone, string> = {
  hero: "border-white/70 bg-transparent text-white",
  page: "border-[#a6a6a6] bg-black text-white",
};

const disabledClass = "cursor-not-allowed opacity-70 hover:translate-y-0";

const regularClass = "min-h-14 gap-3 px-[22px] py-2.5 text-base";

const compactClass = "h-12 w-36 justify-center gap-2 justify-self-center px-2 text-[15px]";

const playBadgeSrc: Record<Lang, string> = {
  uk: playBadgeUk,
  en: playBadgeEn,
};

const playBadgeClass: Record<Lang, { regular: string; compact: string }> = {
  uk: { regular: "h-[73px] w-auto", compact: "h-[63px] w-auto" },
  en: { regular: "h-[83px] w-auto", compact: "h-[71px] w-auto" },
};

function Label({ small, name, compact }: { small: string; name: string; compact: boolean }) {
  if (compact) return <span>{name}</span>;
  return (
    <span>
      <small className="block text-[11px] font-medium uppercase tracking-[0.04em] opacity-90">{small}</small>
      {name}
    </span>
  );
}

export function AppStoreButton({ placement, compact = false }: { placement: Placement; compact?: boolean }) {
  const { t } = useI18n();
  const { links } = useSiteData();
  const url = links.ios.url;

  const image = (
    <img
      src={badge}
      alt={t.stores.appStoreAlt}
      width={168}
      height={56}
      className={`block ${compact ? "h-12 w-36" : "h-14 w-auto"}`}
    />
  );
  const wrapperClass = compact ? "justify-self-center" : "";

  if (!url) {
    return (
      <span aria-disabled="true" className={`inline-flex cursor-not-allowed opacity-60 ${wrapperClass}`}>
        {image}
      </span>
    );
  }

  return (
    <a
      href={url}
      rel="noopener"
      className={`btn-lift inline-flex rounded-xl focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-candy ${wrapperClass}`}
      onClick={() => track("click_app_store", { placement })}
    >
      {image}
    </a>
  );
}

export function AndroidButton({
  tone,
  placement,
  withApkLabel = false,
  compact = false,
}: {
  tone: Tone;
  placement: Placement;
  withApkLabel?: boolean;
  compact?: boolean;
}) {
  const { lang, t } = useI18n();
  const { links, apk } = useSiteData();
  const android = links.android;
  const [preparing, setPreparing] = useState(false);

  useEffect(() => {
    if (!preparing) return;
    const timer = window.setTimeout(() => setPreparing(false), PREPARING_MS);
    return () => window.clearTimeout(timer);
  }, [preparing]);

  if (android.type === "play") {
    const image = (
      <img
        src={playBadgeSrc[lang]}
        alt={t.stores.playStoreAlt}
        width={646}
        height={250}
        className={`block ${compact ? playBadgeClass[lang].compact : playBadgeClass[lang].regular}`}
      />
    );
    const wrapperClass = compact ? "justify-self-center" : "";

    if (!android.url) {
      return (
        <span aria-disabled="true" className={`inline-flex cursor-not-allowed opacity-60 ${wrapperClass}`}>
          {image}
        </span>
      );
    }

    return (
      <a
        href={android.url}
        rel="noopener"
        className={`btn-lift inline-flex rounded-xl focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-candy ${wrapperClass}`}
        onClick={() => track("click_android_download", { placement, source: "play", action: "store" })}
      >
        {image}
      </a>
    );
  }

  const isApk = android.type === "apk";
  const name = compact ? t.stores.androidShort : isApk && withApkLabel ? t.stores.androidApkName : t.stores.androidName;

  if (isApk && !apk.available) {
    return (
      <span aria-disabled="true" className={`${base} ${androidToneClass[tone]} ${disabledClass} ${compact ? compactClass : regularClass}`}>
        <AndroidIcon className={`${compact ? "h-6 w-6" : "h-8 w-8"} ${tone === "page" ? "text-[#3ddc84]" : "text-white"}`} />
        <Label small={t.stores.comingSoon} name={name} compact={compact} />
      </span>
    );
  }

  const scrollsToInstructions = isApk && placement === "hero";

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (preparing) {
      event.preventDefault();
      return;
    }
    if (isApk && !scrollsToInstructions) setPreparing(true);
    track("click_android_download", {
      placement,
      source: android.type,
      action: scrollsToInstructions ? "scroll" : "download",
    });
    if (isApk && !scrollsToInstructions) {
      fetch(android.url, { method: "HEAD" })
        .then((response) => {
          if (response.ok) track("apk_download_started", { placement, version: apk.version });
        })
        .catch(() => undefined);
    }
  };

  return (
    <a
      href={scrollsToInstructions ? "#android" : android.url}
      rel="noopener"
      {...(isApk && !scrollsToInstructions ? { download: "jingle-plan.apk" } : {})}
      className={`${base} ${androidToneClass[tone]} ${compact ? compactClass : regularClass} ${preparing ? "cursor-progress" : ""}`}
      aria-busy={preparing}
      onClick={onClick}
    >
      {preparing ? (
        <Spinner className={compact ? "h-6 w-6" : "h-8 w-8"} />
      ) : (
        <AndroidIcon className={`${compact ? "h-6 w-6" : "h-8 w-8"} ${tone === "page" ? "text-[#3ddc84]" : "text-white"}`} />
      )}
      {preparing ? (
        <span role="status">{compact ? t.stores.preparing : t.stores.preparingFull}</span>
      ) : (
        <Label small={t.stores.androidSmall} name={name} compact={compact} />
      )}
    </a>
  );
}
