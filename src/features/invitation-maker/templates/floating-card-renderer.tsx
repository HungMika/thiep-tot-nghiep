"use client";

/* eslint-disable @next/next/no-img-element -- The local background is captured directly by html-to-image. */

import type { CSSProperties } from "react";
import { MapPin, Phone } from "lucide-react";
import { cardStyleToCssVars } from "../config/card-style";
import { getCardFont } from "../config/card-fonts";
import type { TemplateRendererProps } from "../domain/types";
import { useMeasuredTextFit } from "../hooks/useMeasuredTextFit";
import { TEMPLATE_DEFINITIONS } from "./definitions";
import { readRangeOption } from "./options";
import { FLOATING_CARD_COPY } from "./copy";

const RECIPIENT_LINE_HEIGHT = 1.12;
const MESSAGE_LINE_HEIGHT = 1.12;
const DETAIL_LINE_HEIGHT = 1.15;

type FloatingStyle = CSSProperties & {
  "--floating-photo-shade": string;
};

export function FloatingCardRenderer({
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
  const requestedCardTop = readRangeOption(TEMPLATE_DEFINITIONS["floating-card"], options, "cardTop");
  const cardRadius = readRangeOption(TEMPLATE_DEFINITIONS["floating-card"], options, "cardRadius");
  const photoShade = readRangeOption(TEMPLATE_DEFINITIONS["floating-card"], options, "photoShade");
  const message = FLOATING_CARD_COPY.invitationMessage(graduateName);
  const graduateFit = useMeasuredTextFit(graduateName, theme.titleFontId, {
    maxWidth: size.width * 0.82,
    maxFontSize: size.width * 0.077,
    minFontSize: size.width * 0.02,
    maxLines: 2,
  });
  const recipientFit = useMeasuredTextFit(recipientName, theme.titleFontId, {
    maxWidth: size.width * 0.78,
    maxFontSize: size.width * 0.067,
    minFontSize: size.width * 0.018,
    maxLines: 2,
  });
  const messageFit = useMeasuredTextFit(
    message,
    theme.bodyFontId,
    {
      maxWidth: size.width * 0.78,
      maxFontSize: size.width * 0.025,
      minFontSize: size.width * 0.017,
      maxLines: 4,
    },
    400,
  );
  const venueFit = useMeasuredTextFit(
    venue,
    theme.bodyFontId,
    {
      maxWidth: size.width * 0.78,
      maxFontSize: size.width * 0.023,
      minFontSize: size.width * 0.016,
      maxLines: 5,
    },
    400,
  );
  const contactFit = useMeasuredTextFit(
    contact,
    theme.bodyFontId,
    {
      maxWidth: size.width * 0.78,
      maxFontSize: size.width * 0.022,
      minFontSize: size.width * 0.016,
      maxLines: 2,
    },
    400,
  );

  const verticalGaps = 7 * size.width * 0.009;
  const contentHeight =
    size.width * 0.031 +
    size.width * 0.003 +
    size.width * 0.0225 +
    recipientFit.lines.length * recipientFit.fontSize * RECIPIENT_LINE_HEIGHT +
    messageFit.lines.length * messageFit.fontSize * MESSAGE_LINE_HEIGHT +
    venueFit.lines.length * venueFit.fontSize * DETAIL_LINE_HEIGHT +
    contactFit.lines.length * contactFit.fontSize * DETAIL_LINE_HEIGHT +
    verticalGaps +
    6;
  const cardTopY = Math.min(
    (size.height * requestedCardTop) / 100,
    size.height - contentHeight - 62,
  );
  const safeCardTopY = Math.max((size.height * 55) / 100, cardTopY);
  const schoolLineEstimate = schoolName ? Math.ceil(schoolName.length / 58) : 0;
  const headerHeightEstimate =
    graduateFit.lines.length * graduateFit.fontSize * 1.05 +
    schoolLineEstimate * size.width * 0.027 * 1.2 +
    size.width * 0.015;
  const datePillOverhang = size.width * 0.043; // nửa chiều cao viên thuốc ngày, nhô lên trên thẻ
  const headerBottomY = safeCardTopY - datePillOverhang - 14;
  const headerTopY = Math.min(
    size.height * 0.416,
    headerBottomY - headerHeightEstimate,
  );
  const fontClasses = `${getCardFont(theme.titleFontId).nextFont.variable} ${getCardFont(theme.bodyFontId).nextFont.variable}`;
  const rootStyle: FloatingStyle = {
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
    "--floating-photo-shade": String(photoShade / 100),
  };

  return (
    <article
      ref={rootRef}
      className={`invitation-artboard floating-card-artboard ${fontClasses}`}
      data-template="floating-card"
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
      aria-label={FLOATING_CARD_COPY.previewLabel(recipientName)}
    >
      {photo ? (
        <img
          src={photo.url}
          alt=""
          className="floating-card-photo"
          style={{
            objectPosition: `${photo.settings.positionX}% ${photo.settings.positionY}%`,
            filter: `blur(${Math.max(0, Math.min(20, photo.settings.blur)) * 0.2}cqw)`,
            transform: `scale(${photo.settings.zoom * (1 + Math.max(0, Math.min(20, photo.settings.blur)) / 100)})`,
          }}
        />
      ) : (
        <div className="floating-card-photo-default" aria-hidden="true" />
      )}
      <div className="floating-card-photo-shade" aria-hidden="true" />

      <header
        className="floating-card-header"
        style={{
          top: toCqw(headerTopY, size.width),
          bottom: toCqw(size.height - headerBottomY, size.width),
          left: toCqw(size.width * 0.08, size.width),
          right: toCqw(size.width * 0.08, size.width),
        }}
      >
        <h2
          className="floating-card-graduate"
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
        {schoolName && <p className="floating-card-school">{schoolName}</p>}
      </header>

      <section
        className="floating-card-panel"
        style={{
          top: toCqw(safeCardTopY, size.width),
          right: toCqw(20, size.width),
          bottom: toCqw(20, size.width),
          left: toCqw(20, size.width),
          borderRadius: toCqw(cardRadius, size.width),
          borderWidth: toCqw(1, size.width),
        }}
        aria-label={FLOATING_CARD_COPY.eventKicker}
      >
        <div className="floating-card-date-pill">
          <span>{FLOATING_CARD_COPY.dateLabel}</span>
          <strong>{eventDate}</strong>
        </div>
        <div className="floating-card-content">
          <span className="floating-card-kicker">
            {FLOATING_CARD_COPY.eventKicker}
          </span>
          <span className="floating-card-accent" aria-hidden="true" />
          <p className="floating-card-recipient-label">
            {FLOATING_CARD_COPY.recipientLabel}
          </p>
          <p
            className="floating-card-recipient"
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
            className="floating-card-message"
            style={{
              fontSize: `${(messageFit.fontSize / size.width) * 100}cqw`,
            }}
          >
            {messageFit.lines.map((line, index) => (
              <span className="block" key={`${index}-${line}`}>
                {line}
              </span>
            ))}
          </p>
          {venue && (
            <div
              className="floating-card-detail"
              style={{
                fontSize: `${(venueFit.fontSize / size.width) * 100}cqw`,
              }}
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
              className="floating-card-detail"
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
        </div>
      </section>
    </article>
  );
}

function toCqw(value: number, designWidth: number): string {
  return `${(value / designWidth) * 100}cqw`;
}
