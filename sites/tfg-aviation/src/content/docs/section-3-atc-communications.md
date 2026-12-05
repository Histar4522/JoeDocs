---
title: "Section III. Air Traffic Control and Radio Communication Protocols"
description: "Control state transition rules and standardized ATC radio phraseology specifications for DCX Airport."
banner:
  content: "DCAA [2026] No. 1"
---

## Subsection 3.1 Control State Transition Rules

1. **Controlled Operations (ATC Active):** All aircraft operating within controlled airspace shall strictly comply with active ATC instructions. Unauthorized taxiing, runway entry, or flight operations are strictly prohibited.
2. **Uncontrolled Operations (ATC Inactive):** Operational authority automatically reverts to Autonomous Blind Broadcast Mode. Pilots must broadcast position, altitude, and operational intent prior to taxiing, entering the runway, taking off, entering final approach, or vacating active flight corridors, proceeding only upon verifying zero traffic conflict.

## Subsection 3.2 Standardized Phraseology Specifications

To ensure precise operational clarity, all radio communication shall strictly conform to the following administrative phraseology matrix:

| Operational Phase | Mandatory Pilot Transmission Format | Standard ATC Response Specification |
| :--- | :--- | :--- |
| **Takeoff Clearance Request** | `[ATC] [Callsign/ID], Stand [N], requesting taxi and departure clearance to [Destination].` | `[ATC] [Callsign/ID], cleared taxi to hold short Runway 19.` / `Runway clear, cleared for departure.` |
| **Approach Clearance Request** | `[ATC] [Callsign/ID], [Distance] blocks out, altitude Y=[Value], requesting inbound approach and landing.` | `[ATC] [Callsign/ID], cleared final approach Runway 01. Caution terrain. Report runway vacated.` |
| **Airship Zone Entry** | `[ATC] Airship [Callsign/ID], requesting entry to Airship Holding Area [Zone ID] for holding/mooring.` | `[ATC] [Callsign/ID], cleared entry to Airship Holding Area [Zone ID].` |
| **Mandatory Readback Protocol** | Upon receipt of control instructions, pilot shall read back: `[ATC] Wilco, [Action Readback], [Callsign/ID].` | Acknowledge readback and maintain radar surveillance. |
