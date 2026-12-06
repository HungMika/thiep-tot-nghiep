"use client";

/* eslint-disable @next/next/no-img-element -- The local background is captured directly by html-to-image. */

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { MapPin, Phone } from "lucide-react";
import { cardStyleToCssVars } from "../config/card-style";
import { getCardFont } from "../config/card-fonts";
import type { TemplateRendererProps } from "../domain/types";
import { diagonalGeometry } from "../domain/diagonal-geometry";
import type { DiagonalDirection } from "../domain/diagonal-geometry";
import { useMeasuredTextFit } from "../hooks/useMeasuredTextFit";
import { TEMPLATE_DEFINITIONS } from "./definitions";
import { readRangeOption, readSelectOption, readToggleOption } from "./options";
import { gradientSeamMask } from "../domain/seam-fade";
import { DIAGONAL_SPLIT_COPY } from "./copy";

type DiagonalStyle = CSSProperties & {
  "--diagonal-photo-shade": string;
};

export function DiagonalSplitRenderer({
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
  const angle = readRangeOption(
    TEMPLATE_DEFINITIONS["diagonal-split"],
    options,
    "angle",
  );
  const seamPositionPercent = readRangeOption(
    TEMPLATE_DEFINITIONS["diagonal-split"],
    options,
    "seamPosition",
  );
  const direction: DiagonalDirection =
    readSelectOption(
      TEMPLATE_DEFINITIONS["diagonal-split"],
      options,
      "direction",
    ) === "left"
      ? "left"
      : "right";
  const seamSoftness = readRangeOption(
    TEMPLATE_DEFINITIONS["diagonal-split"],
    options,
    "seamSoftness",
  );
  const photoShade = readRangeOption(
    TEMPLATE_DEFINITIONS["diagonal-split"],
    options,
    "photoShade",
  );
  const showSeamLine = readToggleOption(
    TEMPLATE_DEFINITIONS["diagonal-split"],
    options,
    "seamLine",
  );
  const graduateFit = useMeasuredTextFit(graduateName, theme.titleFontId, {
    maxWidth: size.width * 0.52,
    maxFontSize: size.width * 0.077,
    minFontSize: size.width * 0.02,
    maxLines: 2,
  });
  const recipientFit = useMeasuredTextFit(recipientName, theme.titleFontId, {
    maxWidth: size.width * 0.63,
    maxFontSize: size.width * 0.067,
    minFontSize: size.width * 0.018,
    maxLines: 2,
  });
  const infoRef = useRef<HTMLElement>(null);
  const [infoHeight, setInfoHeight] = useState(0);

  useLayoutEffect(() => {
    const element = infoRef.current;
    if (!element) return;

    const measure = () => {
      const artboard = element.closest(".invitation-artboard");
      const renderedWidth =
        artboard instanceof HTMLElement
          ? artboard.getBoundingClientRect().width
          : 0;
      if (renderedWidth <= 0) return;
      const measuredHeight =
        (element.getBoundingClientRect().height / renderedWidth) * size.width;
      setInfoHeight((current) =>
        Math.abs(current - measuredHeight) < 0.01 ? current : measuredHeight,
      );
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [size.width]);

  const headerTop = size.height * 0.07;
  const headerKickerHeight = size.width * 0.032 * 1.2;
  const headerGap = size.width * 0.02;
  const headerSchoolHeight = size.width * 0.028 * 1.25;
  const headerBottomY =
    headerTop +
    headerKickerHeight +
    graduateFit.lines.length * graduateFit.fontSize * 1.06 +
    (schoolName ? headerSchoolHeight : 0) +
    headerGap * (schoolName ? 2 : 1);
  const geometry = diagonalGeometry({
    angleDeg: angle,
    seamPosition: (seamPositionPercent / 100) * size.height,
    direction,
    width: size.width,
    height: size.height,
    headerBottomY: headerBottomY + seamSoftness,
    infoMinHeight: infoHeight,
  });

  const sideInset = size.width * 0.03;
  const contentWidth = size.width * 0.63;
  const infoPositionStyle: CSSProperties =
    direction === "right"
      ? {
          left: toCqw(size.width - sideInset - contentWidth, size.width),
          right: toCqw(sideInset, size.width),
        }
      : {
          left: toCqw(sideInset, size.width),
          right: toCqw(size.width - sideInset - contentWidth, size.width),
        };
  const fontClasses = `${getCardFont(theme.titleFontId).nextFont.variable} ${getCardFont(theme.bodyFontId).nextFont.variable}`;
  const rootStyle: DiagonalStyle = {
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
    "--diagonal-photo-shade": String(photoShade / 100),
  };
  const maskImage = gradientSeamMask({
    gradientAngleDeg: geometry.gradientAngleDeg,
    seamPosition: geometry.seamGradientPosition,
    softness: seamSoftness,
    designWidth: size.width,
  });

  return (
    <article
      ref={rootRef}
      className={`invitation-artboard diagonal-split-artboard ${fontClasses}`}
      data-template="diagonal-split"
      data-fit-ready={
        graduateFit.ready && recipientFit.ready && infoHeight > 0
          ? "true"
          : "false"
      }
      data-title-font={theme.titleFontId}
      data-body-font={theme.bodyFontId}
      data-export={exportMode ? "true" : undefined}
      style={rootStyle}
      aria-label={DIAGONAL_SPLIT_COPY.previewLabel(recipientName)}
    >
      <div
        className="diagonal-split-photo-wrap"
        style={{ maskImage, WebkitMaskImage: maskImage }}
      >
        {photo ? (
          <img
            src={photo.url}
            alt=""
            className="diagonal-split-photo"
            style={{
              objectPosition: `${photo.settings.positionX}% ${photo.settings.positionY}%`,
              filter: `blur(${Math.max(0, Math.min(20, photo.settings.blur)) * 0.2}cqw)`,
              transform: `scale(${photo.settings.zoom * (1 + Math.max(0, Math.min(20, photo.settings.blur)) / 100)})`,
            }}
          />
        ) : (
          <div className="diagonal-split-photo-default" aria-hidden="true" />
        )}
      </div>
      <div
        className="diagonal-split-photo-shade"
        style={{ maskImage, WebkitMaskImage: maskImage }}
        aria-hidden="true"
      />

      <header
        className={`diagonal-split-header diagonal-split-header-${direction}`}
        style={{
          textAlign: direction === "right" ? "left" : "right",
          alignItems: direction === "right" ? "flex-start" : "flex-end",
        }}
      >
        <span className="diagonal-split-kicker">
          {DIAGONAL_SPLIT_COPY.kicker}
        </span>
        <h2
          className="diagonal-split-graduate"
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
        {schoolName && <p className="diagonal-split-school">{schoolName}</p>}
      </header>

      {showSeamLine && (
        <svg
          className="diagonal-split-seam"
          viewBox={`0 0 ${size.width} ${size.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line
            x1="0"
            y1={geometry.seamYLeft}
            x2={size.width}
            y2={geometry.seamYRight}
          />
        </svg>
      )}

      <section
        ref={infoRef}
        className={`diagonal-split-info diagonal-split-info-${direction}`}
        style={infoPositionStyle}
        aria-label={DIAGONAL_SPLIT_COPY.eventKicker}
      >
        <span className="diagonal-split-info-kicker">
          {DIAGONAL_SPLIT_COPY.eventKicker}
        </span>
        <span className="diagonal-split-accent" aria-hidden="true" />
        <p className="diagonal-split-recipient-label">
          {DIAGONAL_SPLIT_COPY.recipientLabel}
        </p>
        <p
          className="diagonal-split-recipient"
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
        <p className="diagonal-split-message">
          {DIAGONAL_SPLIT_COPY.invitationMessage(graduateName)}
        </p>
        <div className="diagonal-split-date">
          <span>{DIAGONAL_SPLIT_COPY.dateLabel}</span>
          <strong>{eventDate}</strong>
        </div>
        {venue && (
          <div className="diagonal-split-detail">
            <MapPin size="1em" aria-hidden="true" />
            <span>{venue}</span>
          </div>
        )}
        {contact && (
          <div className="diagonal-split-detail diagonal-split-contact">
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
