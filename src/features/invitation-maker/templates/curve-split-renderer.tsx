"use client"

/* eslint-disable @next/next/no-img-element -- The local background is captured directly by html-to-image. */

import { useId } from "react"
import type { CSSProperties } from "react"
import { MapPin, Phone } from "lucide-react"
import { cardStyleToCssVars } from "../config/card-style"
import { getCardFont } from "../config/card-fonts"
import type { TemplateRendererProps } from "../domain/types"
import { curveGeometry } from "../domain/curve-geometry"
import { useMeasuredTextFit } from "../hooks/useMeasuredTextFit"
import { CURVE_SPLIT_COPY } from "./copy"

type CurveStyle = CSSProperties & {
  "--curve-photo-shade": string
}

export function CurveSplitRenderer({
  content,
  theme,
  photo,
  options,
  size,
  exportMode = false,
  rootRef,
}: TemplateRendererProps) {
  const { graduateName, recipientName, eventDate, schoolName, venue, contact } = content
  const curveDepth = clampOption(options.curveDepth, 75, 0, 120)
  const photoShade = clampOption(options.photoShade, 35, 0, 80)
  const geometry = curveGeometry({ curveDepth, width: size.width, height: size.height })
  const clipId = `curve-photo-${useId().replace(/[^A-Za-z0-9_-]/gu, "")}`
  const message = CURVE_SPLIT_COPY.invitationMessage(graduateName)
  const infoRight = size.width - 12
  const infoLeft = Math.max(infoRight - 164, geometry.maxControlX + 12)
  const infoWidth = infoRight - infoLeft
  const graduateFit = useMeasuredTextFit(graduateName, theme.titleFontId, {
    maxWidth: size.width * 0.4,
    maxFontSize: size.width * 0.062,
    minFontSize: size.width * 0.018,
    maxLines: 2,
  })
  const recipientFit = useMeasuredTextFit(recipientName, theme.titleFontId, {
    maxWidth: infoWidth - 8,
    maxFontSize: 23,
    minFontSize: size.width * 0.014,
    maxLines: 2,
  })
  const messageFit = useMeasuredTextFit(message, theme.bodyFontId, {
    maxWidth: infoWidth - 8,
    maxFontSize: size.width * 0.024,
    minFontSize: size.width * 0.015,
    maxLines: 4,
  }, 400)
  const venueFit = useMeasuredTextFit(venue, theme.bodyFontId, {
    maxWidth: infoWidth - 8,
    maxFontSize: size.width * 0.022,
    minFontSize: size.width * 0.014,
    maxLines: 7,
  }, 400)
  const contactFit = useMeasuredTextFit(contact, theme.bodyFontId, {
    maxWidth: infoWidth - 8,
    maxFontSize: size.width * 0.021,
    minFontSize: size.width * 0.014,
    maxLines: 3,
  }, 400)
  const fontClasses = `${getCardFont(theme.titleFontId).nextFont.variable} ${getCardFont(theme.bodyFontId).nextFont.variable}`
  const rootStyle: CurveStyle = {
    ...(exportMode
      ? { width: size.width, height: size.height, maxWidth: "none", border: "none", borderRadius: 0, boxShadow: "none" }
      : { width: "100%", maxWidth: size.width, aspectRatio: `${size.width}/${size.height}` }),
    ...cardStyleToCssVars(theme),
    "--curve-photo-shade": String(photoShade / 100),
  }
  const clipStyle: CSSProperties = { clipPath: `url(#${clipId})` }

  return (
    <article
      ref={rootRef}
      className={`invitation-artboard curve-split-artboard ${fontClasses}`}
      data-template="curve-split"
      data-fit-ready={
        graduateFit.ready && recipientFit.ready && messageFit.ready && venueFit.ready && contactFit.ready ? "true" : "false"
      }
      data-title-font={theme.titleFontId}
      data-body-font={theme.bodyFontId}
      style={rootStyle}
      aria-label={CURVE_SPLIT_COPY.previewLabel(recipientName)}
    >
      <svg className="curve-split-definitions" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={geometry.photoClipPath} />
          </clipPath>
        </defs>
      </svg>
      {photo ? (
        <img
          src={photo.url}
          alt=""
          className="curve-split-photo"
          style={{
            ...clipStyle,
            objectPosition: `${photo.settings.positionX}% ${photo.settings.positionY}%`,
            filter: `blur(${Math.max(0, Math.min(20, photo.settings.blur)) * 0.2}cqw)`,
            transform: `scale(${photo.settings.zoom * (1 + Math.max(0, Math.min(20, photo.settings.blur)) / 100)})`,
          }}
        />
      ) : (
        <div className="curve-split-photo-default" style={clipStyle} aria-hidden="true" />
      )}
      <div className="curve-split-photo-shade" style={clipStyle} aria-hidden="true" />

      <header className="curve-split-header">
        <h2
          className="curve-split-graduate"
          aria-label={graduateName}
          style={{ fontSize: `${(graduateFit.fontSize / size.width) * 100}cqw` }}
        >
          {graduateFit.lines.map((line, index) => <span className="block" key={`${index}-${line}`}>{line}</span>)}
        </h2>
        {schoolName && <p className="curve-split-school">{schoolName}</p>}
      </header>

      <svg className="curve-split-seam" viewBox={`0 0 ${size.width} ${size.height}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={geometry.seamPath} />
      </svg>

      <section
        className="curve-split-info"
        style={{ left: toCqw(infoLeft, size.width), right: toCqw(size.width - infoRight, size.width) }}
        aria-label={CURVE_SPLIT_COPY.eventKicker}
      >
        <span className="curve-split-kicker">{CURVE_SPLIT_COPY.eventKicker}</span>
        <span className="curve-split-accent" aria-hidden="true" />
        <p className="curve-split-recipient-label">{CURVE_SPLIT_COPY.recipientLabel}</p>
        <p
          className="curve-split-recipient"
          aria-label={recipientName}
          style={{ fontSize: `${(recipientFit.fontSize / size.width) * 100}cqw` }}
        >
          {recipientFit.lines.map((line, index) => <span className="block" key={`${index}-${line}`}>{line}</span>)}
        </p>
        <p className="curve-split-message" style={{ fontSize: `${(messageFit.fontSize / size.width) * 100}cqw` }}>
          {messageFit.lines.map((line, index) => <span className="block" key={`${index}-${line}`}>{line}</span>)}
        </p>
        <div className="curve-split-date">
          <span>{CURVE_SPLIT_COPY.dateLabel}</span>
          <strong>{eventDate}</strong>
        </div>
        {venue && (
          <div className="curve-split-detail" style={{ fontSize: `${(venueFit.fontSize / size.width) * 100}cqw` }}>
            <MapPin size="1em" aria-hidden="true" />
            <span>{venueFit.lines.map((line, index) => <span className="block" key={`${index}-${line}`}>{line}</span>)}</span>
          </div>
        )}
        {contact && (
          <div className="curve-split-detail" style={{ fontSize: `${(contactFit.fontSize / size.width) * 100}cqw` }}>
            <Phone size="1em" aria-hidden="true" />
            <span>{contactFit.lines.map((line, index) => <span className="block" key={`${index}-${line}`}>{line}</span>)}</span>
          </div>
        )}
      </section>
    </article>
  )
}

function clampOption(value: number | string | undefined, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

function toCqw(value: number, designWidth: number): string {
  return `${(value / designWidth) * 100}cqw`
}
