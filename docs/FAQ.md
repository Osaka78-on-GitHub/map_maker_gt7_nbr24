# FAQ
## Q: HDD Wear and Tear
### OSAKA78 says
*If I'm overwriting a 296 byte file with 'Simulator Interface Packet GT7 ver 0.0' at 60hz, how long before my HHD gets a hole burnt through the disk, or my house burns down?*

### ASK BRAVE says
Your hard drive will **not** get a hole burnt through it, and your house will **not** burn down.

**Hard Drive Safety:** Modern hard disk drives (HDDs) are mechanical devices designed to handle continuous read/write operations. Writing to a small 296-byte file at 60Hz (3,600 times per minute) is negligible wear. As noted in technical discussions, HDDs do not have a strict limit on write cycles like SSDs do; their lifespan is limited by mechanical failure (bearings, motors) or environmental factors, not by the volume of data written. Even if you overwrote the same sector continuously, the mechanical wear would take years to become relevant, and it would not cause physical damage like "burning" a hole.

**Fire Safety:** The risk of a house burning down due to this specific activity is **effectively zero**. Hard drives do not generate enough heat to cause fires under normal operation, and a 296-byte file write involves minimal electrical current and thermal output. Fire hazards in computers typically arise from power supply failures, short circuits, or dust accumulation, not from routine data logging.

**Key Facts:**
*   **HDD Wear:** Negligible; mechanical failure is the primary risk, not write cycles.
*   **SSD vs. HDD:** Unlike SSDs, which have limited write endurance, HDDs are robust against repeated overwrites.
*   **Fire Risk:** Non-existent for this activity; no significant heat or electrical stress is generated.

**Conclusion:** You can safely continue your simulation logging without worrying about physical damage to your drive or your home.

## Q: SSD Wear and Tear
### OSAKA78 says
*If I'm overwriting a 296 byte file with 'Simulator Interface Packet GT7 ver 0.0' at 60hz, how long before my SSD gives up the ghost, or my house burns down?*

### ASK BRAVE says
#### The math

**Host write rate:**
296 bytes × 60 Hz = **17,760 B/s ≈ 1.53 GB/day**

**Write amplification (WAF):**
Since you're overwriting a single tiny file (fits in one 4 KB page), the SSD's FTL still has to do read-modify-write on the containing block. A conservative WAF for this workload is **3–5×**, so effective NAND wear is roughly **4.6–7.7 GB/day**.

**Lifespan (pessimistic):**

| Scenario | TBW | Effective daily NAND writes | Years to exhaustion |
|----------|-----|---------------------------|-------------------|
| Cheapest 250 GB QLC, WAF 5 | 75 TB | ~7.7 GB/day | **~27 years** |
| Typical 500 GB TLC, WAF 3 | 300 TB | ~4.6 GB/day | **~178 years** |
| 1 TB NVMe, WAF 3 | 600 TB | ~4.6 GB/day | **~356 years** |

Even the most pessimistic case (lowest-end drive, worst-case amplification) gives you **decades**, not hours. In practice, the SSD controller, capacitors, or power delivery will fail long before the NAND cells do.

#### House fire

Same answer as before: **no meaningful risk.** A 296-byte write at 60 Hz draws negligible current and generates no significant heat. Your house is not going to burn down because of a GT7 telemetry packet.

**TL;DR:** You'd need to run this for roughly **25–30 years minimum** before write endurance even becomes a theoretical concern on a budget drive — and in reality the drive will die of old age first. Log away.

