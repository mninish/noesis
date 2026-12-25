# Collaborative adaptive planner

## Inputs
Learning items, effort, evidence, revision due dates, academic deadlines, exams, student availability, dependencies, preferences and locked sessions. Use local dates and explicit timezone handling.
## Proposed scheduling algorithm
1. Collect unfinished academic tasks, learning items and due reviews; exclude user-excluded tasks.
2. Reserve locked sessions and breaks; compute remaining daily capacity.
3. Rank eligible items by deadline urgency, revision urgency, knowledge gap and exam proximity. Proposed normalized weights 0.35/0.25/0.25/0.15; missing factors neutral and explained. Dependencies must be satisfied before dependent tasks.
4. Allocate within available time; split long tasks only where meaningful. Leave overflow visible; never silently overbook.
5. Present reasons and editable draft; user accepts before replacing plan.
6. On missed session or new deadline, suggest changes, preserve locked items and completed history.
## MVP
Daily/weekly view, manual availability, deadlines, revision queue, editable recommendations, lock/reorder/exclude, workload warnings. Future semester/exam forecasting, calendar integration and advanced personalization.
## Acceptance tests
Zero availability produces unscheduled backlog; locked items survive regeneration; overdue tasks visibly prioritized; no duplicate task allocation; dependency cycles flagged; timezone/day rollover correct; missed work can be rescheduled without negative scoring.
