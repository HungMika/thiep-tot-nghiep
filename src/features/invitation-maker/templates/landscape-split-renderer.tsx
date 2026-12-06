"use client";

/* eslint-disable @next/next/no-img-element -- The local background is captured directly by html-to-image. */

import type { CSSProperties } from "react";
import { MapPin, Phone } from "lucide-react";
import { cardStyleToCssVars } from "../config/card-style";
import { getCardFont } from "../config/card-fonts";
import type { TemplateRendererProps } from "../domain/types";
import { landscapeGeometry } from "../domain/landscape-geometry";
import { useMeasuredTextFit } from "../hooks/useMeasuredTextFit";
import { TEMPLATE_DEFINITIONS } from "./definitions";
import { readRangeOption, readToggleOption } from "./options";
import { gradientSeamMask, landscapeSeamGradient } from "../domain/seam-fade";
import { LANDSCAPE_SPLIT_COPY } from "./copy";

type LandscapeStyle = CSSProperties & {
  "--landscape-photo-shade": string;
};

export function LandscapeSplitRenderer({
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
  const edgeSlant = readRangeOption(
    TEMPLATE_DEFINITIONS["landscape-split"],
    options,
    "edgeSlant",
  );
  const edgePosition = readRangeOption(
    TEMPLATE_DEFINITIONS["landscape-split"],
    options,
    "edgePosition",
  );
  const photoShade = readRangeOption(
    TEMPLATE_DEFINITIONS["landscape-split"],
    options,
    "photoShade",
  );
  const seamSoftness = readRangeOption(
    TEMPLATE_DEFINITIONS["landscape-split"],
    options,
    "seamSoftness",
  );
  const showSeamLine = readToggleOption(
    TEMPLATE_DEFINITIONS["landscape-split"],
    options,
    "seamLine",
  );
  const geometry = landscapeGeometry({
    edgeSlantDeg: edgeSlant,
    edgePositionPercent: edgePosition,
    width: size.width,
    height: size.height,
  });
  const infoLeft = geometry.edgeTopX + 12;
  const infoWidth = size.width - infoLeft - 20;
  const headerLeft = size.width * 0.06;
  const headerWidth = Math.max(
    1,
    geometry.edgeBottomX - headerLeft - 12 - seamSoftness,
  );
  const graduateFit = useMeasuredTextFit(graduateName, theme.titleFontId, {
    maxWidth: headerWidth,
    maxFontSize: size.width * 0.055,
    minFontSize: size.width * 0.017,
    maxLines: 2,
  });
  const recipientFit = useMeasuredTextFit(recipientName, theme.titleFontId, {
    maxWidth: infoWidth,
    maxFontSize: size.width * (25 / 630),
    minFontSize: size.width * 0.014,
    maxLines: 2,
  });
  const fontClasses = `${getCardFont(theme.titleFontId).nextFont.variable} ${getCardFont(theme.bodyFontId).nextFont.variable}`;
  const rootStyle: LandscapeStyle = {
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
    "--landscape-photo-shade": String(photoShade / 100),
  };
  const seamGradient = landscapeSeamGradient(geometry, size.width, size.height);
  const maskImage = gradientSeamMask({
    gradientAngleDeg: seamGradient.gradientAngleDeg,
    seamPosition: seamGradient.seamPosition,
    softness: seamSoftness,
    designWidth: size.width,
  });

  return (
    <article
      ref={rootRef}
      className={`invitation-artboard landscape-split-artboard ${fontClasses}`}
      data-template="landscape-split"
      data-fit-ready={
        graduateFit.ready && recipientFit.ready ? "true" : "false"
      }
      data-title-font={theme.titleFontId}
      data-body-font={theme.bodyFontId}
      data-export={exportMode ? "true" : undefined}
      style={rootStyle}
      aria-label={LANDSCAPE_SPLIT_COPY.previewLabel(recipientName)}
    >
      <div
        className="landscape-split-photo-wrap"
        style={{ maskImage, WebkitMaskImage: maskImage }}
      >
        {photo ? (
          <img
            src={photo.url}
            alt=""
            className="landscape-split-photo"
            style={{
              objectPosition: `${photo.settings.positionX}% ${photo.settings.positionY}%`,
              filter: `blur(${Math.max(0, Math.min(20, photo.settings.blur)) * 0.2}cqw)`,
              transform: `scale(${photo.settings.zoom * (1 + Math.max(0, Math.min(20, photo.settings.blur)) / 100)})`,
            }}
          />
        ) : (
          <div className="landscape-split-photo-default" aria-hidden="true" />
        )}
      </div>
      <div
        className="landscape-split-photo-shade"
        style={{ maskImage, WebkitMaskImage: maskImage }}
        aria-hidden="true"
      />

      <header
        className="landscape-split-header"
        style={{
          left: toCqw(headerLeft, size.width),
          width: toCqw(headerWidth, size.width),
        }}
      >
        <h2
          className="landscape-split-graduate"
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
        {schoolName && <p className="landscape-split-school">{schoolName}</p>}
      </header>

      {showSeamLine && (
        <svg
          className="landscape-split-seam"
          viewBox={`0 0 ${size.width} ${size.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line
            x1={geometry.edgeTopX}
            y1="0"
            x2={geometry.edgeBottomX}
            y2={size.height}
          />
        </svg>
      )}

      <section
        className="landscape-split-info"
        style={{
          left: toCqw(infoLeft, size.width),
          right: toCqw(20, size.width),
        }}
      >
        <span className="landscape-split-kicker">
          {LANDSCAPE_SPLIT_COPY.eventKicker}
        </span>
        <span className="landscape-split-accent" aria-hidden="true" />
        <p className="landscape-split-recipient-label">
          {LANDSCAPE_SPLIT_COPY.recipientLabel}
        </p>
        <p
          className="landscape-split-recipient"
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
        <p className="landscape-split-message">
          {LANDSCAPE_SPLIT_COPY.invitationMessage(graduateName)}
        </p>
        <div className="landscape-split-date">
          <span>{LANDSCAPE_SPLIT_COPY.dateLabel}</span>
          <strong>{eventDate}</strong>
        </div>
        {venue && (
          <div className="landscape-split-detail">
            <MapPin size="1em" aria-hidden="true" />
            <span>{venue}</span>
          </div>
        )}
        {contact && (
          <div className="landscape-split-detail">
            <Phone size="1em" aria-hidden="true" />
            <span>{contact}</span>
          </div>
        )}
      </section>
    </article>
  );
}

function toCqw(value: number, designWidth: number): string {
  return `${(value / designWidth) * 100}cqw`;
}
