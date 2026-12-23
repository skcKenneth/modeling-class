# Should a ten-seat planetarium sell twelve tickets?

**C24 revision · Classroom simulation · One student · Self-review only · No submission**

## Summary

I compared four advance sales limits under two ways of handling extra arrivals. For each limit I multiplied net points by the chances of zero, one and three absences and added the results. Under the supplied base chances, paying all extra arrivals gave its highest expected score of 92.70 points at eleven sales. Rebooking one extra arrival first gave 97.20 at twelve, the best score overall. Each winner requires full compensation for at most one visitor. If rebooking is cancelled, sell eleven under the original chances. If only the chances change as specified, sell eleven with rebooking for 95.40 points and no compensation. These are scores under the classroom rules. With full compensation alone at the changed chances, ten beats eleven by 1.80 points. Actual absence frequencies remain unknown.

## 中文摘要

本研究比較四個預售量及兩種超額到場處理方式。各方案的期望淨分等於缺席零、一和三人的淨分分別乘以相應機會後的總和。按原定機會，全數退補以售十一張最高，為 92.70 分。先安排最多一人改期以售十二張最高，為 97.20 分，亦是整體首選。兩者最多均需向一人退補。若只取消改期，應售十一張。若只改用題目第二組機會，則售十一張並保留改期，期望淨分為 95.40，無人需要退補。改用第二組機會而只比較全退補的十張與十一張時，十張高 1.80 分。這些是課堂情境的計算結果，實際缺席頻率仍待記錄。

## 1. The decision

A director can sell 10, 11, 12 or 13 tickets for a show with ten seats [1]. Each sale brings nine points, even when the buyer stays home. One more sale can fill an empty seat or leave a visitor without a place.

The director chooses the limit before seeing attendance. I rank plans by expected net points and report separately how many people may need full compensation. A director who cannot make any compensation payments might choose a different plan.

I compare two ways to deal with extra arrivals in Section 3 and test two changes separately in Section 4. Both comparisons use the same three possible numbers of absences at every sales level.

## 2. Inputs and counting method

The classroom brief [1] supplies the actions and the input file [2] supplies the following chances. The two rows each sum to one. These probabilities are given inputs and do not come from visitor records.

| Scenario | 0 absent | 1 absent | 3 absent |
|---|---:|---:|---:|
| Base | 0.35 | 0.40 | 0.25 |
| Stress | 0.60 | 0.25 | 0.15 |

I assume all tickets offered are sold and each arriving buyer needs one seat. If a later place is open, one excess visitor can use it at the given cost. A rebooked visitor receives no further payment. The 18 points for a compensated visitor already include the refund.

| Symbol | Meaning | Values or calculation |
|---|---|---|
| n | Tickets sold by the director | 10, 11, 12, 13 |
| a | Buyers absent | 0, 1, 3 |
| s | People seated now | n − a, capped at 10 |
| e | People without seats | n − a − s |
| r | People rebooked | 0 or 1 |
| c | People compensated | e − r |
| S | Net points | 9n − 6r − 18c |

For **Pay**, set r to zero. For **Move**, set r to one only when at least one person lacks a seat and rebooking is available. In either case subtract the cost of moving r people and paying c people from the same advance revenue. Check that s + r + c equals the number arriving.

For example, start with the base row with one absent [2]. At twelve sales there are 12 − 1 = 11 arrivals and 12 × 9 = 108 points. Seat ten, leaving one. Under Pay, subtract 18 to get 90 points. Under Move, subtract six to get 102. This case contributes 0.40 × 102 = 40.80 points to the expected Move score. Repeat for each remaining absence count, add the three contributions and record the largest c, in people.

## 3. Base results

**Table 1.** Calculated outcomes using the rules of [1]. The number seated is shared by both plans. Paid counts full compensation only. Move was available throughout this table.

| n | a | Seated | Pay paid | Pay points | Move rebooked | Move paid | Move points |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 0 | 10 | 0 | 90 | 0 | 0 | 90 |
| 10 | 1 | 9 | 0 | 90 | 0 | 0 | 90 |
| 10 | 3 | 7 | 0 | 90 | 0 | 0 | 90 |
| 11 | 0 | 10 | 1 | 81 | 1 | 0 | 93 |
| 11 | 1 | 10 | 0 | 99 | 0 | 0 | 99 |
| 11 | 3 | 8 | 0 | 99 | 0 | 0 | 99 |
| 12 | 0 | 10 | 2 | 72 | 1 | 1 | 84 |
| 12 | 1 | 10 | 1 | 90 | 1 | 0 | 102 |
| 12 | 3 | 9 | 0 | 108 | 0 | 0 | 108 |
| 13 | 0 | 10 | 3 | 63 | 1 | 2 | 75 |
| 13 | 1 | 10 | 2 | 81 | 1 | 1 | 93 |
| 13 | 3 | 10 | 0 | 117 | 0 | 0 | 117 |

```
Sales  Pay (points)                    Move (points)
10     ############################## 90  ==============================  90
11     ###########################    81  =============================== 93
12     ########################       72  ============================    84
13     #####################          63  =========================       75
```

**Figure 1.** Net points at full attendance by tickets sold, from the zero-absence rows in Table 1. Each # for Pay and each = for Move represents three points, with bars starting at zero.

At eleven sales, rebooking one visitor raises the full-attendance score from 81 to 93 (Figure 1). The change saves 18 − 6 = 12 points. At ten sales everyone fits, so the two scores coincide.

For eleven tickets under Pay, Table 1 gives 81, 99 and 99 points for zero, one and three absent respectively. Their weighted sum is 0.35 × 81 + 0.40 × 99 + 0.25 × 99 = 92.70 points. The extra sale beats the 90 points from ten tickets by 2.70 on average even though it loses nine when everyone attends.

**Table 2.** Base expected points and maximum numbers fully compensated across the three absence cases. Bold scores lead their column.

| Sales | Pay points | Pay max paid | Move points | Move max paid |
|---:|---:|---:|---:|---:|
| 10 | 90.00 | 0 | 90.00 | 0 |
| 11 | **92.70** | 1 | 96.90 | 0 |
| 12 | 88.20 | 2 | **97.20** | 1 |
| 13 | 83.70 | 3 | 92.70 | 2 |

At twelve sales under Move, the three contributions are 0.35 × 84 = 29.40, 0.40 × 102 = 40.80 and 0.25 × 108 = 27.00. They total 97.20 points, just 0.30 above eleven sales. The twelfth sale takes the largest compensation count from zero to one. If no payments are allowed, eleven with Move is the highest scoring base plan that meets that condition.

## 4. Separate tests

**Cancellation only.** With no place available later, r is always zero. Both rules then give the Pay columns in Table 2. The best available choice is eleven sales for 92.70 points, 4.50 below the original best, with one person compensated at most.

**Changed chances only.** Restore the later place. Keep the costs and all the counts in Table 1, changing the three multipliers to 0.60, 0.25 and 0.15.

**Table 3.** Expected net points and maximum numbers compensated under the changed chances.

| Sales | Pay points | Pay max paid | Move points | Move max paid |
|---:|---:|---:|---:|---:|
| 10 | **90.00** | 0 | 90.00 | 0 |
| 11 | 88.20 | 1 | **95.40** | 0 |
| 12 | 81.90 | 2 | 92.10 | 1 |
| 13 | 75.60 | 3 | 85.80 | 2 |

For Move at eleven, 0.60 × 93 + 0.25 × 99 + 0.15 × 99 = 95.40. This leads twelve by 3.30 points. Full attendance now carries more weight and the lower full-attendance score for twelve makes an extra sale less attractive.

### 4.1 Reply to the classroom challenge

For the requested comparison of ten and eleven sales under Pay alone, ten wins when the probability of full attendance rises to 0.60. Ten always earns 90. With eleven the only payment occurs when everyone arrives. The expected score is therefore 99 − 18 × 0.60 = 88.20. Ten leads by 1.80. Under the original chance, 99 − 18 × 0.35 = 92.70 favoured eleven.

I added this comparison because the recommendation for eleven under the new chances in Table 3 relies on rebooking. With Pay alone the two limits tie when the full-attendance chance is 9/18 = 0.50. This calculation compares only two sales limits and one rule. It cannot decide which plan wins when a transfer is available.

## 5. Checks and limits

When thirteen arrive, ten sit, one moves and two receive compensation under Move. This accounts for everyone and leaves 117 − 6 − 36 = 75 points. When three of thirteen stay home, all ten arrivals sit and the full 117 points remain. These checks test the two ends of the calculation.

Neither check measures real behaviour. At comparable shows with equal sales, record tickets sold and arrivals before assigning seats, including people later moved or paid. Subtract arrivals from sales and count shows at each absence level. Cases outside the three supplied numbers would require rebuilding the table. A visitor might also decline a transfer. The cancellation test covers complete loss of rebooking and leaves individual refusals unresolved.

## 6. Conclusion

At the original chances, choose twelve sales with one possible transfer for the highest expected score. The small gain over eleven comes with one possible compensation payment. If the later show closes, choose eleven with full compensation. With rebooking still open and the second set of chances, choose eleven and transfer the extra visitor if everyone comes.

## Sources

1. Mathematical Modeling. [Unit 15.1, planetarium mock contest](https://skckenneth.github.io/modeling-class/core/unit/15.1/#task-15.1-capstone). Classroom rules and required comparisons. Local copy `15.1.txt`.
2. Mathematical Modeling. [Planetarium input table](https://skckenneth.github.io/modeling-class/writing/data/planetarium.csv). Local copy `planetarium.csv`, six input rows.
3. Mathematical Modeling writing lessons [C11](https://skckenneth.github.io/modeling-class/writing/c11/), [C14](https://skckenneth.github.io/modeling-class/writing/c14/), [C15](https://skckenneth.github.io/modeling-class/writing/c15/) and [C23](https://skckenneth.github.io/modeling-class/writing/c23/). Instructions for recording outcomes, weighting, changing one condition and assembling the paper.

## Appendix A. Memo to the director

Dear Director,

Please open sales for twelve tickets if one later seat is available and you can make one full compensation payment. Seat up to ten visitors, rebook one extra visitor if needed and pay 18 points to anyone still without a place. At the original chances this returns 97.20 expected points after costs. At most one person receives full compensation.

Eleven sales with that same transfer option give up just 0.30 expected points and avoid compensation. Choose this limit if you cannot make a payment.

Check the later seat before opening sales. If it is unavailable under the original chances, sell eleven and compensate the one possible excess visitor. Expect 92.70 points. If only the absence chances change to the second set, sell eleven with the transfer option for 95.40 expected points and no compensation.

If full attendance becomes 60% likely and you are comparing only ten and eleven sales with no transfer, take ten. Its 90 points beat 88.20 for eleven.

Please record actual arrivals before seating and review the chances before the next show.

Student analyst

## Appendix B. Rerun and contributions

Use the six supplied rows in `planetarium.csv` as input version 1. No coding is required.

1. For each number of sales, copy the three absence counts. Compute arrivals, seating, transfers, payments and net points in Section 2 order. Compare the first twelve sets with Table 1.
2. For each fixed sale count and rule, multiply the three scores by the corresponding base chances. Add them and take the highest payment count from the three rows. Compare with Table 2.
3. For cancellation repeat the base rows with zero transfers. For changed chances restore transfers and use the stress rows. Compare with Section 4 and Table 3.
4. Compare individual cases with `outcomes.csv` and grouped scores with `expected.csv`. In cancellation rows the Move label means the attempted transfer has no place available. If totals differ, check the first differing count before checking the weights.

The simulation used `scores.py` as an arithmetic checker. The optional commands `python scores.py planetarium.csv detail` and `python scores.py planetarium.csv` print individual and grouped results respectively.

I covered the reading, calculation, writing and self-check roles alone. My lesson work is in `C01.json` through `C24.json`. The proposed team duties in C21 were practice. The earlier version is `competition-C23.md`. I added Section 4.1, checked the two summaries and changed the memo to distinguish the restricted comparison. A follow-up could ask how the rebooking cost affects the choice between eleven and twelve when the original chances hold. No team or independent reader verified this revision.
