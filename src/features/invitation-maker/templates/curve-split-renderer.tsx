"use client";

/* eslint-disable @next/next/no-img-element -- The local background is captured directly by html-to-image. */

import { useId } from "react";
import type { CSSProperties } from "react";
import { MapPin, Phone } from "lucide-react";
import { cardStyleToCssVars } from "../config/card-style";
import { getCardFont } from "../config/card-fonts";
import type { TemplateRendererProps } from "../domain/types";
import { curveGeometry } from "../domain/curve-geometry";
import { useMeasuredTextFit } from "../hooks/useMeasuredTextFit";
import { TEMPLATE_DEFINITIONS } from "./definitions";
import { readRangeOption, readToggleOption } from "./options";
import { curveSeamFadePath } from "../domain/seam-fade";
import { SeamFade } from "./seam-fade";
import { CURVE_SPLIT_COPY } from "./copy";

type CurveStyle = CSSProperties & {
  "--curve-photo-shade": string;
};

export function CurveSplitRenderer({
  content,
  theme,
  photo,
  options,
  size,
  exportMode = false,
  rootRef,
}: TemplateRendererProps) {
  const { graduateName, recipientName, eventDate, schoolName, venue, contact } =
    content;
  const curveDepth = readRangeOption(
    TEMPLATE_DEFINITIONS["curve-split"],
    options,
    "curveDepth",
  );
  const photoShade = readRangeOption(
    TEMPLATE_DEFINITIONS["curve-split"],
    options,
    "photoShade",
  );
  const seamSoftness = readRangeOption(
    TEMPLATE_DEFINITIONS["curve-split"],
    options,
    "seamSoftness",
  );
  const showSeamLine = readToggleOption(
    TEMPLATE_DEFINITIONS["curve-split"],
    options,
    "seamLine",
  );
  const geometry = curveGeometry({
    curveDepth,
    width: size.width,
    height: size.height,
  });
  const clipId = `curve-photo-${useId().replace(/[^A-Za-z0-9_-]/gu, "")}`;
  const message = CURVE_SPLIT_COPY.invitationMessage(graduateName);
  const infoLeft = geometry.infoLeft;
  const infoWidth = Math.max(1, geometry.infoWidth);
  const infoRight = infoLeft + infoWidth;
  const headerWidth = Math.max(
    1,
    Math.min(
      size.width * 0.4,
      geometry.midpointX - size.width * 0.06 - seamSoftness - 8,
    ),
  );
  const graduateFit = useMeasuredTextFit(graduateName, theme.titleFontId, {
    maxWidth: headerWidth,
    maxFontSize: size.width * 0.062,
    minFontSize: size.width * 0.018,
    maxLines: 2,
  });
  const recipientFit = useMeasuredTextFit(recipientName, theme.titleFontId, {
    maxWidth: infoWidth - 8,
    maxFontSize: 23,
    minFontSize: size.width * 0.014,
    maxLines: 2,
  });
  const messageFit = useMeasuredTextFit(
    message,
    theme.bodyFontId,
    {
      maxWidth: infoWidth - 8,
      maxFontSize: size.width * 0.024,
      minFontSize: size.width * 0.015,
      maxLines: 4,
    },
    400,
  );
  const venueFit = useMeasuredTextFit(
    venue,
    theme.bodyFontId,
    {
      maxWidth: infoWidth - 8,
      maxFontSize: size.width * 0.022,
      minFontSize: size.width * 0.014,
      maxLines: 7,
    },
    400,
  );
  const contactFit = useMeasuredTextFit(
    contact,
    theme.bodyFontId,
    {
      maxWidth: infoWidth - 8,
      maxFontSize: size.width * 0.021,
      minFontSize: size.width * 0.014,
      maxLines: 3,
    },
    400,
  );
  const fontClasses = `${getCardFont(theme.titleFontId).nextFont.variable} ${getCardFont(theme.bodyFontId).nextFont.variable}`;
  const rootStyle: CurveStyle = {
    ...(exportMode
      ? {
          width: size.width,
          height: size.height,
          maxWidth: "none",
          border: "none",
          borderRadius: 0,
          boxShadow: "none",
        }
      : {
          width: "100%",
          maxWidth: size.width,
          aspectRatio: `${size.width}/${size.height}`,
        }),
    ...cardStyleToCssVars(theme),
    "--curve-photo-shade": String(photoShade / 100),
  };
  const clipStyle: CSSProperties = { clipPath: `url(#${clipId})` };

  return (
    <article
      ref={rootRef}
      className={`invitation-artboard curve-split-artboard ${fontClasses}`}
      data-template="curve-split"
      data-fit-ready={
        graduateFit.ready &&
        recipientFit.ready &&
        messageFit.ready &&
        venueFit.ready &&
        contactFit.ready
          ? "true"
          : "false"
      }
      data-title-font={theme.titleFontId}
      data-body-font={theme.bodyFontId}
      data-export={exportMode ? "true" : undefined}
      style={rootStyle}
      aria-label={CURVE_SPLIT_COPY.previewLabel(recipientName)}
    >
      <svg
        className="curve-split-definitions"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={geometry.photoClipPath} />
          </clipPath>
        </defs>
      </svg>
      <div className="curve-split-photo-wrap" style={clipStyle}>
        {photo ? (
          <img
            src={photo.url}
            alt=""
            className="curve-split-photo"
            style={{
              objectPosition: `${photo.settings.positionX}% ${photo.settings.positionY}%`,
              filter: `blur(${Math.max(0, Math.min(20, photo.settings.blur)) * 0.2}cqw)`,
              transform: `scale(${photo.settings.zoom * (1 + Math.max(0, Math.min(20, photo.settings.blur)) / 100)})`,
            }}
          />
        ) : (
          <div className="curve-split-photo-default" aria-hidden="true" />
        )}
      </div>
      <div
        className="curve-split-photo-shade"
        style={clipStyle}
        aria-hidden="true"
      />

      <header
        className="curve-split-header"
        style={{ width: toCqw(headerWidth, size.width) }}
      >
        <h2
          className="curve-split-graduate"
          aria-label={graduateName}
          style={{
            fontSize: `${(graduateFit.fontSize / size.width) * 100}cqw`,
          }}
        >
          {graduateFit.lines.map((line, index) => (
            <span className="block" key={`${index}-${line}`}>
              {line}
            </span>
          ))}
        </h2>
        {schoolName && <p className="curve-split-school">{schoolName}</p>}
      </header>

      <svg
        className="curve-split-seam"
        viewBox={`0 0 ${size.width} ${size.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <SeamFade pathD={curveSeamFadePath(geometry)} softness={seamSoftness} />
        {showSeamLine && <path d={geometry.seamPath} />}
      </svg>

      <section
        className="curve-split-info"
        style={{
          left: toCqw(infoLeft, size.width),
          right: toCqw(size.width - infoRight, size.width),
        }}
        aria-label={CURVE_SPLIT_COPY.eventKicker}
      >
        <span className="curve-split-kicker">
          {CURVE_SPLIT_COPY.eventKicker}
        </span>
        <span className="curve-split-accent" aria-hidden="true" />
        <p className="curve-split-recipient-label">
          {CURVE_SPLIT_COPY.recipientLabel}
        </p>
        <p
          className="curve-split-recipient"
          aria-label={recipientName}
          style={{
            fontSize: `${(recipientFit.fontSize / size.width) * 100}cqw`,
          }}
        >
          {recipientFit.lines.map((line, index) => (
            <span className="block" key={`${index}-${line}`}>
              {line}
            </span>
          ))}
        </p>
        <p
          className="curve-split-message"
          style={{ fontSize: `${(messageFit.fontSize / size.width) * 100}cqw` }}
        >
          {messageFit.lines.map((line, index) => (
            <span className="block" key={`${index}-${line}`}>
              {line}
            </span>
          ))}
        </p>
        <div className="curve-split-date">
          <span>{CURVE_SPLIT_COPY.dateLabel}</span>
          <strong>{eventDate}</strong>
        </div>
        {venue && (
          <div
            className="curve-split-detail"
            style={{ fontSize: `${(venueFit.fontSize / size.width) * 100}cqw` }}
          >
            <MapPin size="1em" aria-hidden="true" />
            <span>
              {venueFit.lines.map((line, index) => (
                <span className="block" key={`${index}-${line}`}>
                  {line}
                </span>
              ))}
            </span>
          </div>
        )}
        {contact && (
          <div
            className="curve-split-detail"
            style={{
              fontSize: `${(contactFit.fontSize / size.width) * 100}cqw`,
            }}
          >
            <Phone size="1em" aria-hidden="true" />
            <span>
              {contactFit.lines.map((line, index) => (
                <span className="block" key={`${index}-${line}`}>
                  {line}
                </span>
              ))}
            </span>
          </div>
        )}
      </section>
    </article>
  );
}

function toCqw(value: number, designWidth: number): string {
  return `${(value / designWidth) * 100}cqw`;
}
