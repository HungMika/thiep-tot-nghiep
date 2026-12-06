"use client"

/* eslint-disable @next/next/no-img-element -- The local background is captured directly by html-to-image. */

import type { CSSProperties } from "react"
import { MapPin, Phone } from "lucide-react"
import { cardStyleToCssVars } from "../config/card-style"
import { getCardFont } from "../config/card-fonts"
import type { TemplateRendererProps } from "../domain/types"
import { diagonalGeometry } from "../domain/diagonal-geometry"
import type { DiagonalDirection } from "../domain/diagonal-geometry"
import { useMeasuredTextFit } from "../hooks/useMeasuredTextFit"
import { DIAGONAL_SPLIT_COPY } from "./copy"

type DiagonalStyle = CSSProperties & {
  "--diagonal-photo-shade": string
}

export function DiagonalSplitRenderer({
  content,
  theme,
  photo,
  options,
  size,
  exportMode = false,
  rootRef,
}: TemplateRendererProps) {
  const { graduateName, recipientName, eventDate, schoolName, venue, contact } = content
  const angle = clampOption(options.angle, 27, 10, 45)
  const seamPositionPercent = clampOption(options.seamPosition, 64, 48, 74)
  const direction: DiagonalDirection = options.direction === "left" ? "left" : "right"
  const seamSoftness = clampOption(options.seamSoftness, 14, 0, 48)
  const photoShade = clampOption(options.photoShade, 35, 0, 80)
  const geometry = diagonalGeometry({
    angleDeg: angle,
    seamPosition: (seamPositionPercent / 100) * size.height,
    direction,
    width: size.width,
    height: size.height,
  })
  const graduateFit = useMeasuredTextFit(graduateName, theme.titleFontId, {
    maxWidth: size.width * 0.52,
    maxFontSize: size.width * 0.077,
    minFontSize: size.width * 0.02,
    maxLines: 2,
  })
  const recipientFit = useMeasuredTextFit(recipientName, theme.titleFontId, {
    maxWidth: size.width * 0.63,
    maxFontSize: size.width * 0.067,
    minFontSize: size.width * 0.018,
    maxLines: 2,
  })

  const sideInset = size.width * 0.03
  const contentWidth = size.width * 0.63
  const innerEdgeX = direction === "right" ? size.width - sideInset - contentWidth : sideInset + contentWidth
  const seamAtInnerEdge = geometry.seamYLeft + (geometry.seamYRight - geometry.seamYLeft) * (innerEdgeX / size.width)
  const infoTop = Math.max(size.height * 0.5, seamAtInnerEdge + 12)
  const infoPositionStyle: CSSProperties = direction === "right"
    ? { left: toCqw(size.width - sideInset - contentWidth, size.width), right: toCqw(sideInset, size.width) }
    : { left: toCqw(sideInset, size.width), right: toCqw(size.width - sideInset - contentWidth, size.width) }
  const fontClasses = `${getCardFont(theme.titleFontId).nextFont.variable} ${getCardFont(theme.bodyFontId).nextFont.variable}`
  const rootStyle: DiagonalStyle = {
    ...(exportMode
      ? { width: size.width, height: size.height, maxWidth: "none", border: "none", borderRadius: 0, boxShadow: "none" }
      : { width: "100%", maxWidth: size.width, aspectRatio: `${size.width}/${size.height}` }),
    ...cardStyleToCssVars(theme),
    "--diagonal-photo-shade": String(photoShade / 100),
  }
  const photoClip = polygonClipPath(geometry)
  const maskImage = createSeamMask(geometry, seamSoftness)

  return (
    <article
      ref={rootRef}
      className={`invitation-artboard diagonal-split-artboard ${fontClasses}`}
      data-template="diagonal-split"
      data-fit-ready={graduateFit.ready && recipientFit.ready ? "true" : "false"}
      data-title-font={theme.titleFontId}
      data-body-font={theme.bodyFontId}
      style={rootStyle}
      aria-label={DIAGONAL_SPLIT_COPY.previewLabel(recipientName)}
    >
      {photo ? (
        <img
          src={photo.url}
          alt=""
          className="diagonal-split-photo"
          style={{
            clipPath: photoClip,
            maskImage,
            WebkitMaskImage: maskImage,
            objectPosition: `${photo.settings.positionX}% ${photo.settings.positionY}%`,
            filter: `blur(${Math.max(0, Math.min(20, photo.settings.blur)) * 0.2}cqw)`,
            transform: `scale(${photo.settings.zoom * (1 + Math.max(0, Math.min(20, photo.settings.blur)) / 100)})`,
          }}
        />
      ) : (
        <div className="diagonal-split-photo-default" style={{ clipPath: photoClip }} aria-hidden="true" />
      )}
      <div className="diagonal-split-photo-shade" style={{ clipPath: photoClip }} aria-hidden="true" />

      <header
        className={`diagonal-split-header diagonal-split-header-${direction}`}
        style={{ textAlign: direction === "right" ? "left" : "right", alignItems: direction === "right" ? "flex-start" : "flex-end" }}
      >
        <span className="diagonal-split-kicker">{DIAGONAL_SPLIT_COPY.kicker}</span>
        <h2
          className="diagonal-split-graduate"
          aria-label={graduateName}
          style={{ fontSize: `${(graduateFit.fontSize / size.width) * 100}cqw` }}
        >
          {graduateFit.lines.map((line, index) => <span className="block" key={`${index}-${line}`}>{line}</span>)}
        </h2>
        {schoolName && <p className="diagonal-split-school">{schoolName}</p>}
      </header>

      <svg
        className="diagonal-split-seam"
        viewBox={`0 0 ${size.width} ${size.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <line x1="0" y1={geometry.seamYLeft} x2={size.width} y2={geometry.seamYRight} />
      </svg>

      <section
        className={`diagonal-split-info diagonal-split-info-${direction}`}
        style={{ ...infoPositionStyle, top: toCqw(infoTop, size.width) }}
        aria-label={DIAGONAL_SPLIT_COPY.eventKicker}
      >
        <span className="diagonal-split-info-kicker">{DIAGONAL_SPLIT_COPY.eventKicker}</span>
        <span className="diagonal-split-accent" aria-hidden="true" />
        <p className="diagonal-split-recipient-label">{DIAGONAL_SPLIT_COPY.recipientLabel}</p>
        <p
          className="diagonal-split-recipient"
          aria-label={recipientName}
          style={{ fontSize: `${(recipientFit.fontSize / size.width) * 100}cqw` }}
        >
          {recipientFit.lines.map((line, index) => <span className="block" key={`${index}-${line}`}>{line}</span>)}
        </p>
        <p className="diagonal-split-message">{DIAGONAL_SPLIT_COPY.invitationMessage(graduateName)}</p>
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
  )
}

function clampOption(value: number | string | undefined, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

function toCqw(value: number, designWidth: number): string {
  return `${(value / designWidth) * 100}cqw`
}

function polygonClipPath(geometry: ReturnType<typeof diagonalGeometry>): string {
  return `polygon(0cqw 0cqw, 100cqw 0cqw, 100cqw ${toCqw(geometry.seamYRight, geometry.width)}, 0cqw ${toCqw(geometry.seamYLeft, geometry.width)})`
}

function createSeamMask(geometry: ReturnType<typeof diagonalGeometry>, softness: number): string {
  const opaqueStop = toCqw(geometry.seamGradientPosition - softness, geometry.width)
  const clearStop = toCqw(geometry.seamGradientPosition + 2, geometry.width)
  return `linear-gradient(${geometry.gradientAngleDeg}deg, #000 ${opaqueStop}, transparent ${clearStop})`
}
