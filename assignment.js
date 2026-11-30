/* Public labels and given variables, not a student-visible answer key. */
export const OFFICIAL_TITLES=["The Guard's Response","The Guard's Alibi","Clock Calibration","Faulty Records","The Reliability Test"];
export const OFFICIAL_GOALS=[
"Estimate the guard's true average response using a 95% confidence interval.",
"Test if historical mean response differs from seven minutes, and report the decision.",
"Construct the clock-error variance confidence interval, then test variability.",
"Estimate the percentage of wrong security timestamps and show its interval.",
"Test if the faulty timestamp rate is higher than its normal 10% baseline."
];
export const OFFICIAL_GIVENS={
"1M":[["n","16","Independent shifts"],["x̄","8 min","Sample mean"],["s","2 min","Sample standard deviation"],["df","15","Degrees of freedom"],["t*","2.13145","95% critical t"]],
"2M":[["H₀","μ = 7 min","Null hypothesis"],["H₁","μ ≠ 7 min","Alternative"],["x̄","8 min","Sample mean"],["s","2 min","Sample SD"],["n","16","Sample size"],["α","0.05","Two-sided level"]],
"3V":[["n","16","Clock-error observations"],["s²","1 min²","Sample variance"],["df","15","Degrees of freedom"],["χ²₀.₉₇₅","27.488","Lower-tail quantile"],["χ²₀.₀₂₅","6.262","Lower-tail quantile"]],
"3W":[["H₀","σ² ≤ 0.25","Null variance (min²)"],["H₁","σ² > 0.25","Alternative"],["s²","1 min²","Sample variance"],["n","16","Sample size"],["χ²₀.₉₅","24.996","5% upper-tail cutoff"],["α","0.05","Significance level"]],
"4P":[["X","24","Faulty records"],["n","100","Sample size"],["p̂","0.24","Sample proportion"],["z*","1.96","95% critical Z"]],
"5P":[["H₀","p ≤ 0.10","Null proportion"],["H₁","p > 0.10","Alternative"],["X","24","Faulty records"],["n","100","Sample size"],["p₀","0.10","Reference rate"],["α","0.05","One-sided level"]]
};