// i18n.js - Internationalization labels for Usool Research
// Static translations for UI labels (English and Arabic)

const LABELS = {
    en: {
        // Navigation
        search: "Search",
        market_universe: "Market Universe",
        tools: "Tools",
        market_overview: "Market Overview",
        homepage_title: "Market Overview",
        industries_count: "industries",
        comparing_industries: "Comparing industry performance and metrics across the Saudi market",
        sidebar_brand: "Usool Research",
        stocks: "Stocks",
        funds: "Funds",
        screener: "Screener",
        valuation_snapshot: "Valuation Snapshot",
        governance_tracker: "Governance Tracker",
        footer_snapshot: "Valuation Snapshot",
        fund_cost_calculator: "Cost Calculator",
        back_link: "← Market Overview",
        download_factsheet: "Download PDF Factsheet",
        settings: "Settings",
        watchlist: "My Watchlist",
        follow: "Follow",
        following: "Following",
        unfollow: "Unfollow",
        watchlist_empty: "You haven't followed any companies yet.",
        watchlist_empty_hint: "Use the ☆ Follow button on any company page to add it here.",
        watchlist_limit: "companies on Free plan",
        fund_watchlist_empty: "You're not following any funds yet.",
        fund_watchlist_empty_cta: "Browse funds and start following the ones that matter to you.",
        browse_funds: "Browse Funds",
        remove: "Remove",
        added_at: "Added",
        ticker: "Ticker",
        company: "Company",
        roic: "ROIC",

        // Company Hero
        current_price: "Current Price",
        fair_value: "Model Estimate",
        upside: "Model vs Price Gap",
        speculative: "--",

        // Metrics
        beta: "Beta",
        de_ratio: "D/E",
        cost_of_equity: "Cost of Equity",
        wacc: "WACC",
        market_cap: "Market Cap",
        enterprise_value: "Enterprise Value",
        shares_outstanding: "Shares Outstanding",
        sector: "Sector",
        load_error: "Could not load data.",
        retry: "Retry",
        skip_to_content: "Skip to content",
        latest_filing: "Latest Filing",

        // Valuation Multiples
        pe_ratio: "P/E Ratio",
        pb_ratio: "P/B Ratio",
        div_yield: "Dividend Yield",
        ev_ebitda: "EV/EBITDA",
        ev_sales: "EV/Sales",
        profit_margin: "Profit Margin",
        payout_ratio: "Payout Ratio",

        // Financials Table
        metric: "Metric",
        revenue: "Revenue",
        ebit: "EBIT*",
        ebitda: "EBITDA*",
        net_income: "Net Income",
        fcff: "FCFF*",
        total_assets: "Total Assets",
        total_debt: "Total Debt*",
        total_equity: "Total Equity",
        capex: "CapEx",
        cash: "Cash",
        dividends: "Dividends",
        working_capital: "Working Capital",
        depreciation: "Depreciation & Amortization",
        interest_expense: "Interest Expense",
        nopat: "NOPAT*",
        invested_capital: "Invested Capital*",
        ebit_reported: "Reported EBIT",
        nr_adjustment: "Non-Recurring Adj.",
        adjusted_metrics_note: "Derived or adjusted metrics.",

        // Bank Financials
        net_special_commission_income: "Net Interest Income (NII)",
        total_operating_income: "Total Operating Income",
        provision_for_credit_losses: "Provision for Credit Losses",
        operating_profit: "Operating Profit",
        total_operating_expenses: "Total Operating Expenses",
        ppop: "Pre-Provision Operating Profit (PPOP)",
        loans_net: "Loans & Advances (Net)",
        customer_deposits: "Customer Deposits",
        nim: "Net Interest Margin",
        cost_to_income: "Cost / Income",
        roe_ratio: "Return on Equity (ROE)",
        roa: "Return on Assets",
        loan_to_deposit: "Loan / Deposit Ratio",
        price_to_ppop: "P/PPOP",
        price_to_deposits: "P/Deposits",
        operating_income_ttm: "Operating Income (TTM)",

        // Insurance Financials
        insurance_revenue: "Insurance Revenue",
        gross_written_premiums: "Gross Written Premiums",
        net_earned_premiums: "Net Earned Premiums",
        net_claims_incurred: "Net Claims Incurred",
        net_underwriting_income: "Net Underwriting Income",
        investment_income: "Investment Income",
        insurance_liabilities: "Insurance Liabilities",
        combined_ratio: "Combined Ratio",
        loss_ratio: "Loss Ratio",
        price_to_gwp: "P/GWP",
        price_to_insurance_revenue: "P/Ins Rev",
        net_earned_premiums_ttm: "Net Earned Premiums (TTM)",

        // Bank/Insurance label overrides
        roe_label: "ROE",
        roe_sub: "Return on Equity",
        equity_based_growth_sub: "Equity-based",

        // Repurposed hero card labels (banks/insurance)
        roe_ke_gap_label: "EQUITY VALUE CREATION",
        roe_ke_gap_sub: "Excess Return on Equity over Cost of Equity",
        price_to_ppop_label: "EARNINGS YIELD",
        price_to_ppop_sub: "Price relative to Pre-Provision Operating Profit",
        price_to_insurance_revenue_label: "INSURANCE REVENUE PRICING",
        price_to_insurance_revenue_sub: "Price relative to Insurance Revenue (IFRS 17)",
        nim_label: "Net Interest Margin",
        cost_income_label: "Cost / Income",
        combined_ratio_label: "Combined Ratio",
        loss_ratio_label: "Loss Ratio",

        // Bank health metrics (Risk Profile)
        ldr_label: "Loan / Deposit",
        ldr_sub: "Funding Stability",
        casa_label: "CASA Ratio",
        casa_sub: "Low-Cost Funding",
        ecl_label: "ECL Coverage",
        ecl_sub: "Provision Adequacy",
        car_label: "Capital Adequacy",
        car_sub: "Total CAR",
        npl_label: "NPL Ratio",
        npl_sub: "Non-Performing Loans",

        // Insurance health metrics (Risk Profile)
        combined_ratio_sub: "Underwriting Efficiency",
        loss_ratio_sub: "Claims / Premiums",
        expense_ratio_label: "Expense Ratio",
        expense_ratio_sub: "OpEx / Premiums",
        solvency_margin_label: "Solvency Margin",
        solvency_margin_sub: "Capital Adequacy",
        retention_ratio_label: "Retention Ratio",
        retention_ratio_sub: "Est. from Balance Sheet",

        // Industry table - bank columns
        asset_quality_capital: "Asset Quality & Capital",
        npl_pct: "NPL %",
        casa_pct: "CASA %",
        cet1_pct: "CET1 %",

        // Tabs
        overview: "Overview",
        valuation: "Key Metrics",
        financials: "Financials",
        financial_highlights: "Financial Highlights",
        governance: "Governance",
        stock_performance: "Stock Performance",
        return_1y: "1 Year",
        chart: "Chart",
        company_profile: "Company Profile",
        stock_screener: "Stock Screener",

        // Stock Performance Tab
        trading_activity: "TRADING ACTIVITY",
        liquidity_volatility_1y: "Liquidity & Volatility (1Y)",
        adv_1y: "ADV (1Y)",
        avg_daily_volume: "Avg Daily Volume (Shares)",
        volatility_1y: "VOLATILITY (1Y)",
        annualized_std_dev: "Annualized Std Dev",
        historical_returns: "HISTORICAL RETURNS",
        total_return_relative: "Total Return (Abs) & Relative to Peers",
        period: "Period",
        return_label: "Return",
        relative_vs_sector: "Relative (vs Sector)",
        period_3m: "3 Months",
        period_6m: "6 Months",
        period_1y: "1 Year",
        period_3y: "3 Years",
        period_5y: "5 Years",

        // Governance
        governance_issues: "Governance Issues",
        governance_considerations: "Potential Governance Considerations",
        no_governance_issues: "No governance considerations detected",
        materiality_score: "Materiality",
        mitigating_factors: "Mitigating Factors",
        government_entity: "Government Entity",
        overall_risk: "Overall Risk",

        // Story
        business_summary: "Business Summary",
        the_story: "The Story",
        source: "Source",

        // Risk
        debt_equity: "Debt / Equity",

        // Metric Subtitles
        fundamental_growth_sub: "5-Year Avg",
        roic_sub: "5-Year Avg",
        beta_sub: "Market Sensitivity",
        cost_of_equity_sub: "Required Equity Return",
        profit_margin_sub: "Net Profit / Revenue",
        div_yield_sub: "Trailing 12 Months",
        payout_ratio_sub: "Dividends / Net Income",

        // Section Headers
        performance: "Performance",
        returns_distributions: "Returns & Distributions",
        growth_profitability_context: "Growth & Profitability Context",
        risk_profile: "Risk Profile",
        cost_funding_leverage: "Cost of funding and leverage",
        risk_context: "Risk Context",
        market_pricing: "Market Pricing",
        what_market_paying: "What the market is paying today",
        bottom_line: "Bottom Line",
        fundamental_growth: "Sustainable Growth Rate",
        implied_return_irr: "Implied Return (IRR)",
        reverse_dcf_price: "Reverse Model Estimate at Price",
        intrinsic_value_dcf: "Historical Cash Flow Estimate",
        vs_current_price: "vs Current Price",
        price_book: "Price/Book",
        price_earnings: "Price/Earnings",

        // Quality Radar + Health Scores (Feature F)
        qr_title: "Quality Radar",
        qr_subtitle: "Where this company sits versus sector peers on observable fundamentals.",
        qr_axis_value: "Value",
        qr_axis_growth: "Growth",
        qr_axis_profitability: "Profitability",
        qr_axis_health: "Health",
        qr_axis_dividend: "Dividend",
        qr_piotroski: "Financial Health",
        qr_piotroski_sub: "Fundamental strength across profitability, leverage & efficiency",
        qr_altman: "Balance-Sheet Resilience",
        qr_altman_sub: "How sturdy the balance sheet looks",
        qr_eq: "Earnings Quality",
        qr_eq_sub: "A statistical check on reported earnings",
        qr_foot: "Percentiles are versus sector peers on observable ratios. Scores fill in as new annual filings are processed; \"N/A\" means not enough data yet.",
        qr_zone_safe: "Safe",
        qr_zone_grey: "Grey",
        qr_zone_distress: "Distress",
        qr_flag_clean: "Clean",
        qr_flag_watch: "Watch",
        qr_flag_elevated: "Elevated",
        qr_na: "N/A",
        health_quality_group: "Health & Quality",
        piotroski_f: "Financial Health",
        altman_zone: "Resilience",
        altman_z: "Resilience Score",
        radar_health: "Health Score",
        radar_value: "Value Score",
        radar_growth: "Growth Score",
        radar_profitability: "Profitability Score",
        radar_dividend: "Dividend Score",
        // Feature E: What Changed card
        we_title: "What changed",
        we_since: "Since",
        we_new_financials: "New financials incorporated",
        lbl_growth: "Growth Rate",
        net_margin: "Net Margin",

        // Key Value Metrics
        roic_wacc_gap: "VALUE CREATION",
        roic_vs_wacc_sub: "Excess Return on Capital",
        ev_fcff_label: "CASH FLOW PAYBACK",
        ev_fcff_sub: "Years of cash flows to cover Enterprise Value",

        // Industry
        industry_analysis: "Industry Analysis",
        companies: "companies",

        ttm: "TTM",
        fiscal_year_end: "Fiscal Year End",
        last_updated: "Last Updated",
        
        // Research Hub
        research_headline: "Research",
        research_subtitle: "Independent, data-driven Saudi Arabia stock market research.",

        // Actions
        loading: "Loading...",
        no_data: "No data available",
        error: "Error loading data",

        // Screener
        stock_screener_title: "Stock Screener",
        filter_companies_desc: "Filter companies by industry and valuation metrics",
        sector_filter: "Sector",
        all_sectors: "All Sectors",
        display_columns: "Display Columns",
        columns_hint: "Ticker, Name, Sector always shown",
        valuation_group: "Valuation",
        risk_cost_group: "Risk & Cost",
        profitability_group: "Profitability",
        range_filters: "Range Filters",
        clear_filters: "Clear Filters",
        apply_filters: "Apply Filters",

        // Fund Screener
        fund_screener: "Fund Screener",
        fund_screener_title: "Fund Screener",
        filter_funds_desc: "Filter funds by category and performance metrics",
        category_filter: "Category",
        all_categories: "All Categories",
        fund_columns_hint: "Fund Name and Category always shown",
        fund_name: "Fund",
        ter: "TER",
        fees: "Fees",
        funds_found: "funds found",
        fair_value: "Model Estimate",
        upside: "Model vs Price Gap",
        wacc: "WACC",
        growth: "Growth",

        // Industry Page
        comparing_companies: "Comparing companies in this sector",
        comparing_industries: "Comparing industry performance and metrics across the Saudi market",
        industry_performance: "Industry Performance (Normalized)",
        revenue_market_share: "Revenue Market Share (TTM)",
        stock_performance_normalized: "Stock Performance (Normalized)",
        btn_3m: "3 Months",
        btn_1y: "1 Year",
        ev_comparison: "Enterprise Value Comparison",
        market_cap_comparison: "Market Cap Comparison",
        detailed_metrics: "Detailed Metrics Comparison",
        company: "Company",
        multiples: "Multiples",
        returns: "Returns",
        risk: "Risk",
        gov_score: "Governance Score",

        // Homepage Update Tracker
        next_update: "Next update...",
        weekly_updates: "Updates on first Sunday of every month",
        latest_analysis: "Check out the latest analysis...",
        countdown_days: "Days",
        countdown_hours: "Hours",
        countdown_min: "Min",
        countdown_sec: "Sec",
        last_update_label: "Last update",
        companies_tracked: "companies tracked",

        // Valuation Cards
        fair_value_label: "MODEL ESTIMATE",
        upside_downside: "MODEL VS PRICE GAP",
        implied_return: "IMPLIED RETURN (IRR)",
        reverse_dcf_at_price: "Reverse Model Estimate at Price",
        sar_share: "SAR / Share",
        model_estimate_footnote: "Based on historical cash flow valuation model",
        model_disclaimer: "Data based on historical financial reports and market data. Derived metrics are estimates.",
        as_of: "As of",

        // Settings Page
        preferences: "Preferences",
        dark_mode: "Dark Mode",
        dark_mode_desc: "Switch between light and dark theme.",
        language: "Language / اللغة",
        language_desc: "Display content in English or Arabic.",
        compact_view: "Compact View",
        compact_view_desc: "Reduce whitespace for denser data display in the dashboard.",
        newsletter: "Newsletter",
        newsletter_desc: "Receive updates about newly added companies and market insights.",
        factory_reset: "Factory Reset",
        factory_reset_desc: "Clear all local cache, history, and preferences. This cannot be undone.",
        reset_application: "Reset Application",
        back_to_dashboard: "← Back to Dashboard",
        account: "Account",
        referral_program: "Referral Program",
        referral_title: "Give 1 Month Pro, Get 1 Month Free",
        referral_desc: "Share Usool Research with other investors. When a friend signs up using your unique link, you both receive 1 month of premium Pro access completely free!",
        referral_link_label: "Your Unique Referral Link",
        copy_link: "Copy Link",
        copied: "Copied!",

        // Checkout Page
        checkout_title: "Upgrade to Pro",
        checkout_desc: "Complete your subscription to unlock the powerful stock screener and extended watchlist. A smarter capital market starts with informed investors.",
        checkout_loading: "Loading checkout...",
        back_to_settings: "Back to Settings",

        // Upgrade Modal
        upgrade_title: "A smarter capital market starts with informed investors",
        upgrade_desc: "Join the Vision — unlock the powerful stock screener and extend your watchlist beyond 5 companies. Just 25 SAR/month.",
        upgrade_price: "25",
        upgrade_currency: "SAR/month",
        upgrade_trial: "Cancel anytime",
        upgrade_start: "Subscribe Now",
        upgrade_later: "Maybe Later",

        // Footer & Legal
        footer_contact: "Contact Us",
        footer_disclaimer: "For informational purposes only. Not investment advice.",
        footer_terms_link: "Terms of Service",
        footer_research: "Research",
        nav_companies: "Companies",
        nav_funds: "Funds",
        nav_research: "Research",
        nav_tools: "Tools",
        tools_hub: "Tools Hub",
        nav_about: "About",
        footer_calculator: "Fund Calculator",
        footer_companies: "Companies",
        footer_funds: "Funds",
        footer_terms: "Terms of Service",

        // Login / Sign-up
        login_signin_title: "Sign in to your account",
        login_signup_title: "Create your free account",
        login_reset_title: "Reset your password",
        login_fullname: "Full Name",
        login_fullname_placeholder: "Your name",
        login_email: "Email",
        login_password: "Password",
        login_signin_btn: "Sign In",
        login_signup_btn: "Create Account",
        login_reset_btn: "Send Reset Link",
        login_forgot: "Forgot password?",
        login_no_account: "Don't have an account?",
        login_create: "Create one",
        login_has_account: "Already have an account?",
        login_remember: "Remember your password?",
        login_signup_success: "Account created! Check your email to confirm, then sign in.",
        login_reset_success: "Check your email for a password reset link.",
        login_error_generic: "Something went wrong. Please try again.",
        login_error_exists: "An account with this email already exists.",
        login_error_invalid: "Incorrect email or password.",
        login_error_unconfirmed: "Please confirm your email first. Check your inbox for the confirmation link.",
        login_error_rate: "Too many attempts. Please wait a moment and try again.",
        login_error_weakpw: "Password must be at least 6 characters.",
        login_error_bademail: "Please enter a valid email address.",
        login_error_network: "Connection problem. Check your internet and try again.",
        login_error_samepw: "Your new password must be different from the old one.",
        login_name_required: "Please enter your name.",
        login_tos_agree: "I agree to the",
        login_tos_link: "Terms of Service",
        login_tos_required: "You must agree to the Terms of Service.",
        login_newsletter: "Subscribe to our newsletter for market updates",
        login_newsletter_required: "Newsletter subscription is required.",
        terms_title: "Terms of Service",
        terms_last_updated: "Last Updated",
        terms_purpose_title: "Purpose & Nature of Content",
        terms_purpose_text: "Usool Research (\"the Platform\") is a financial research and data aggregation tool designed to help users understand publicly traded companies on the Saudi Exchange (Tadawul). The Platform organizes, summarizes, and analyzes publicly available financial data to support informed decision-making.",
        terms_purpose_text2: "All content on this Platform, including but not limited to estimates, scores, metrics, narratives, and analysis, is provided for informational and educational purposes only. This content does not constitute investment advice, financial advice, or a recommendation to buy, sell, or hold any security.",
        terms_cma_title: "Regulatory Disclosure (CMA)",
        terms_cma_text: "This Platform is not authorized or licensed by the Saudi Capital Market Authority (CMA) to provide investment advice, financial planning services, or securities recommendations.",
        terms_cma_text2: "We are not a registered investment advisor, broker-dealer, or Capital Market Institution (CMI). The analysis and estimates presented are computational models based on publicly available data and should not be interpreted as professional investment recommendations.",
        terms_cma_text3: "Users should consult with a CMA-licensed financial advisor before making any investment decisions.",
        terms_accuracy_title: "Data Accuracy & Limitations",
        terms_accuracy_text: "While we strive to provide accurate and timely information, we make no guarantees regarding the accuracy, completeness, or timeliness of any data presented on this Platform. Financial data is sourced from public filings and may contain errors, omissions, or delays.",
        terms_accuracy_text2: "Past performance indicators and historical data are not indicative of future results. Model estimates are based on models with inherent assumptions and limitations.",
        terms_responsibility_title: "User Responsibility",
        terms_responsibility_text: "By using this Platform, you acknowledge that you are solely responsible for your own investment decisions. You agree to conduct your own independent research and due diligence before making any investment.",
        terms_responsibility_text2: "The Platform is a tool to assist your research, not a substitute for professional financial advice. Use of this Platform is at your own risk.",
        terms_liability_title: "Limitation of Liability",
        terms_liability_text: "To the maximum extent permitted by law, Usool Research and its operators shall not be liable for any direct, indirect, incidental, consequential, or punitive damages arising from your use of, or inability to use, this Platform.",
        terms_liability_text2: "This includes, but is not limited to, any losses incurred from investment decisions made based on information obtained from this Platform.",
        terms_ip_title: "Intellectual Property",
        terms_ip_text: "All original content, analysis, narratives, scoring methodologies, and user interface designs on this Platform are proprietary. Unauthorized reproduction, distribution, or commercial use of this content is prohibited without explicit written consent.",
        terms_privacy_title: "Privacy",
        terms_privacy_text: "We respect your privacy. Any personal information collected through account registration or usage analytics is used solely to improve the Platform experience. We do not sell personal data to third parties.",
        terms_changes_title: "Changes to Terms",
        terms_changes_text: "We reserve the right to modify these Terms of Service at any time. Continued use of the Platform following any changes constitutes acceptance of the revised terms.",

        // Funds
        stocks: "Stocks",
        funds: "Funds",
        fund_overview: "Fund Overview",
        fund_overview_title: "Fund Overview",
        funds_count: "funds",
        fund_categories: "Fund Categories",
        comparing_fund_categories: "Comparing fund performance across categories in the Saudi market",
        top_performers: "Top Performers (YTD)",
        top_performers_prefix: "Top Performers",
        bottom_performers: "Bottom Performers (YTD)",
        bottom_performers_prefix: "Bottom Performers",
        aum_by_category: "AUM by Category",
        aum_by_fund: "AUM by Fund",
        aum_distribution: "AUM Distribution",
        rest: "Rest",
        prev_page: "← Prev",
        next_page: "Next →",
        by_category: "By Category",
        by_manager: "By Manager",
        category_returns: "Average Returns by Category",
        fund_returns: "Average Returns by Fund",
        fund_category_metrics: "Fund Category Comparison",
        fund_family_metrics: "Fund Family Comparison",
        fund_manager: "Fund Manager",
        category: "Category",
        total_aum: "Total AUM",
        avg_returns: "Avg Returns",
        avg_ter: "Avg TER",
        avg_fees: "Avg Fees",
        net_of_fees: "(net of fees)",
        return_1m: "1M",
        return_3m: "3 Months",
        return_ytd: "YTD",
        return_3y: "3Y",
        nav_per_unit: "NAV/Unit",
        aum: "AUM",
        total_expense_ratio: "TER",
        fund_manager: "Fund Manager",
        risk_level: "Risk Level",
        shariah_compliant: "Shariah Compliant",
        alpha: "Edge vs Market",
        volatility: "Volatility",
        management_fee: "Management Fee",
        fund_comparison: "Fund Comparison",
        search_stocks: "Ticker or company...",
        search_funds: "Search funds...",
        comparing_funds_in_category: "Comparing fund performance and metrics within",
        fund_return_3m: "3M",
        fund_return_6m: "6M",
        fund_return_1y: "1Y",
        fund_return_3y: "3Y",
        fund_return_5y: "5Y",
        return_since_inception: "Since Inception",

        // Fund Detail Page
        fund_profile: "Fund Profile",
        fees_costs: "Fees & Costs",
        fund_performance_tab: "Performance",
        holdings_financials: "Holdings & Financials",
        fee_schedule_tc: "Maximum Allowable Fees",
        actual_expenses: "Actual Expenses (Annual Report)",
        cost_of_investing: "Cost of Investing — Hypothetical 10,000 SAR Investment",
        hyp_10k_disclaimer: "Assuming 5% annual return before fees, this is the estimated SAR amount paid in fees over time.",
        risk_metrics: "Risk Metrics",
        nav_chart: "NAV Chart",
        nav_history: "NAV History",
        fund_financials: "Fund Financials",
        top_holdings: "Top Holdings",
        fund_managers: "Fund Managers",
        expense_item: "Expense Item",
        amount: "Amount",
        pct_of_aum: "% of AUM",
        from_tc: "From T&C",
        subscription_fee: "Subscription Fee",
        redemption_fee: "Redemption Fee",
        performance_fee: "Performance Fee",
        management_fees: "Management Fees",
        custody_fee: "Custody Fee",
        audit_fee: "Audit Fee",
        zakat_fee: "Zakat Fee",
        directors_fee: "Directors' Fee",
        cma_fee: "CMA Fee",
        tadawul_fee: "Tadawul Fee",
        other_expenses: "Other Expenses",
        total_expenses: "Total Expenses",
        after_1_year: "After 1 Year",
        after_5_years: "After 5 Years",
        after_10_years: "After 10 Years",
        fees_paid: "fees paid",
        fund_type_label: "TYPE",
        inception_date: "INCEPTION",
        currency: "CURRENCY",
        risk_level_label: "RISK LEVEL",
        nav_frequency_label: "NAV FREQUENCY",
        min_subscription: "MIN. SUBSCRIPTION",
        fund_manager_label: "FUND MANAGER",
        benchmark_label: "BENCHMARK",
        latest_annual_report: "LATEST REPORT",
        total_income: "Total Income",
        total_liabilities: "Total Liabilities",
        net_asset_value_label: "Net Asset Value",
        units_in_issue: "Units in Issue",
        alpha_label: "Edge vs Market",
        sharpe_ratio: "Reward for Risk",
        r_squared: "R²",
        period_1m: "1 Month",
        since_inception: "Since Inception",
        actual_expenses_base: "Actual Expenses",
        holdings_tab: "Holdings",
        financials_tab: "Financials",
        fund_manager_label: "Fund Manager",
        board_members: "Board Members",
        shariah_advisors: "Shariah Advisors",
        fund_financials_base: "Fund Financials",
        back: "Back",
        yes: "Yes",
        no: "No",
        // Fund Detail — dynamic JS labels
        as_of: "As of",
        period: "Period",
        return_label: "Return",
        relative_vs_peers: "Relative (vs Peers)",
        period_3m: "3 Months",
        period_6m: "6 Months",
        period_1y: "1 Year",
        period_3y: "3 Years (Ann.)",
        period_5y: "5 Years (Ann.)",
        peer_avg: "Peer Avg",
        fund_ter: "Fund TER",
        of_initial: "of initial investment",
        sharpe_ratio_5y: "Reward for Risk (5Y)",
        fof_notice_title: "Fund of Funds",
        fof_notice: "This fund invests in other funds. The TER and expenses shown reflect only the direct costs of this fund and do not include fees charged by the underlying funds it holds.",
        historical_returns: "Historical Returns",

        // ─── Portfolio Lab ───
        portfolio_lab: "Portfolio Lab",
        pl_title: "Portfolio Lab",
        pl_subtitle: "Assemble a basket of Tadawul-listed names and review its descriptive historical risk profile against the market.",
        pl_build_heading: "Build a basket",
        pl_build_sub: "Start from your watchlist or a sector, then add or remove names. Weighting is applied automatically.",
        pl_analyze_watchlist: "Analyze my Watchlist",
        pl_starter_watchlist: "My Watchlist",
        pl_starter_sector: "Equal-weight a sector",
        pl_starter_blue: "Large-cap sample",
        pl_starters_label: "Starting points",
        pl_starters_note: "Convenience starting points you can edit.",
        pl_search_placeholder: "Add a company by name or ticker…",
        pl_basket: "Basket",
        pl_basket_empty: "No names added yet. Add companies above or load your watchlist.",
        pl_clear_basket: "Clear",
        pl_holdings_count: "names",
        pl_weighting: "Weighting",
        pl_weighting_equal: "Equal",
        pl_weighting_cap: "Cap-weighted",
        pl_weighting_invvol: "Inverse volatility",
        pl_window: "Window",
        pl_window_max: "Max",
        pl_window_5y: "5Y",
        pl_window_3y: "3Y",
        pl_window_1y: "1Y",
        pl_scale_amount: "Starting amount (SAR)",
        pl_analyze: "Analyze basket",
        pl_analyzing: "Analyzing…",
        pl_select_sector: "Choose a sector",
        pl_min_holdings: "Add at least two names to analyze.",
        pl_insufficient_holdings: "Add at least two names that have usable price history.",
        pl_insufficient_overlap: "These names don't share enough overlapping history to analyze.",
        pl_no_price_data: "No price history found for these names.",
        pl_already_added: "Already in your basket.",
        pl_error: "Could not analyze this basket. Please try again.",
        pl_view_planner: "Planner view",
        pl_view_analyst: "Analyst view",
        pl_results_heading: "Risk dashboard",
        pl_window_label: "Window analyzed",
        pl_surviving: "Names included",
        pl_missing: "Excluded (no usable history)",
        pl_vs_benchmark: "vs Total Market",
        pl_benchmark_name: "Total Market (TR)",
        pl_portfolio: "Portfolio",
        // Metric labels
        pl_cagr: "Annualized return (CAGR)",
        pl_total_return: "Total return",
        pl_volatility: "Volatility",
        pl_max_drawdown: "Maximum drawdown",
        pl_recovery_days: "Recovery time",
        pl_beta: "Beta",
        pl_alpha: "Edge vs Market",
        pl_sharpe: "Reward for Risk",
        pl_sortino: "Downside Reward for Risk",
        pl_var_95: "Value at Risk (95%)",
        pl_var_99: "Value at Risk (99%)",
        pl_cvar_95: "Conditional VaR (95%)",
        pl_avg_correlation: "Average correlation",
        pl_hhi: "Concentration (HHI)",
        pl_effective_n: "Effective number of names",
        pl_days: "days",
        // Planner cards
        pl_planner_growth: "How it moved",
        pl_planner_growth_sub: "Annualized growth of the basket versus the broad market over the window.",
        pl_planner_swings: "How much it swung",
        pl_planner_swings_sub: "Year-to-year variability. Higher means a bumpier ride.",
        pl_planner_worst: "Worst stretch",
        pl_planner_worst_sub: "The largest peak-to-trough decline observed in the window.",
        pl_planner_market: "Move with the market",
        pl_planner_market_sub: "A beta near 1 moves roughly in line with the market; above 1 is more sensitive.",
        // Charts
        pl_growth_chart_title: "Growth of starting amount",
        pl_growth_chart_sub: "Where a starting balance would have ended, based on currently-listed names.",
        pl_drawdown_chart_title: "Drawdown (underwater)",
        pl_drawdown_chart_sub: "Decline from the prior peak, over time.",
        pl_composition_title: "Composition",
        pl_composition_sub: "Applied weights by holding.",
        pl_sector_mix_title: "Sector mix",
        pl_correlation_title: "Correlation",
        pl_correlation_sub: "How closely the daily returns of the holdings moved together.",
        pl_quality_title: "Quality fingerprint",
        pl_quality_sub: "Average descriptive profile of the holdings, relative to sector peers.",
        pl_quality_piotroski: "Avg Financial Health",
        pl_quality_scored: "Names scored",
        pl_quality_altman: "Resilience zones",
        pl_quality_earnings: "Earnings-quality flags",
        // Survivorship + compliance
        pl_survivorship_banner: "Computed on currently-listed names only. Past behaviour is descriptive and is not a prediction of future results.",
        pl_metrics_unavailable: "Some metrics need a longer overlap with the benchmark and are shown as —.",
        pl_not_advice: "Descriptive historical risk, not investment advice.",
        pl_zone_safe: "Safe",
        pl_zone_grey: "Grey",
        pl_zone_distress: "Distress",
        pl_flag_clean: "Clean",
        pl_flag_watch: "Watch",
        pl_flag_elevated: "Elevated",
        pl_na: "—",
        pl_remove: "Remove"
    },

    ar: {
        // Navigation
        search: "بحث",
        market_universe: "السوق",
        tools: "الأدوات",
        market_overview: "نظرة السوق",
        homepage_title: "نظرة السوق",
        industries_count: "قطاع",
        comparing_industries: "مقارنة أداء القطاعات والمؤشرات عبر السوق السعودي",
        sidebar_brand: "أصول ريسيرش",
        stocks: "الأسهم",
        funds: "الصناديق",

        // Funds
        fund_overview: "نظرة عامة على الصناديق",
        fund_overview_title: "نظرة عامة على الصناديق",
        funds_count: "صندوق",
        fund_categories: "فئات الصناديق",
        comparing_fund_categories: "مقارنة أداء الصناديق عبر الفئات في السوق السعودي",
        top_performers: "الأفضل أداءً (منذ بداية العام)",
        top_performers_prefix: "الأفضل أداءً",
        bottom_performers: "الأسوأ أداءً (منذ بداية العام)",
        bottom_performers_prefix: "الأسوأ أداءً",
        aum_by_category: "حجم الأصول حسب الفئة",
        aum_by_fund: "حجم الأصول حسب الصندوق",
        aum_distribution: "توزيع حجم الأصول",
        rest: "الباقي",
        prev_page: "→ السابق",
        next_page: "التالي ←",
        by_category: "حسب الفئة",
        by_manager: "حسب المدير",
        category_returns: "متوسط العوائد حسب الفئة",
        fund_returns: "متوسط العوائد حسب الصندوق",
        fund_category_metrics: "مقارنة فئات الصناديق",
        fund_family_metrics: "مقارنة مدراء الصناديق",
        fund_manager: "مدير الصندوق",
        category: "الفئة",
        total_aum: "إجمالي حجم الأصول",
        avg_returns: "متوسط العوائد",
        avg_ter: "متوسط نسبة المصروفات",
        avg_fees: "متوسط الرسوم",
        net_of_fees: "(بعد خصم الرسوم)",
        return_1m: "شهر",
        return_3m: "3 أشهر",
        return_ytd: "منذ بداية العام",
        return_3y: "3 سنوات",
        nav_per_unit: "صافي قيمة الأصول/وحدة",
        aum: "حجم الأصول",
        total_expense_ratio: "نسبة المصروفات",
        fund_manager: "مدير الصندوق",
        risk_level: "مستوى المخاطر",
        shariah_compliant: "متوافق مع الشريعة",
        alpha: "الأفضلية مقابل السوق",
        volatility: "التذبذب",
        management_fee: "رسوم الإدارة",
        fund_comparison: "مقارنة الصناديق",
        search_stocks: "رمز أو شركة...",
        search_funds: "ابحث عن صندوق...",
        comparing_funds_in_category: "مقارنة أداء ومؤشرات الصناديق ضمن",
        fund_return_3m: "3 أشهر",
        fund_return_6m: "6 أشهر",
        fund_return_1y: "سنة",
        fund_return_3y: "3 سنوات",
        fund_return_5y: "5 سنوات",
        return_since_inception: "منذ التأسيس",

        // Fund Detail Page
        fund_profile: "ملف الصندوق",
        fees_costs: "الرسوم والتكاليف",
        fund_performance_tab: "الأداء",
        holdings_financials: "الأصول والبيانات المالية",
        fee_schedule_tc: "الحد الأقصى للرسوم المسموح بها",
        actual_expenses: "المصروفات الفعلية (التقرير السنوي)",
        cost_of_investing: "تكلفة الاستثمار — استثمار افتراضي 10,000 ريال",
        hyp_10k_disclaimer: "بافتراض عائد سنوي 5% قبل خصم الرسوم، هذا تقدير للمبلغ المدفوع كرسوم بالريال على مدار الفترة.",
        risk_metrics: "مؤشرات المخاطر",
        nav_chart: "الرسم البياني لصافي الأصول",
        nav_history: "تاريخ صافي الأصول",
        fund_financials: "البيانات المالية للصندوق",
        top_holdings: "أكبر الاستثمارات",
        fund_managers: "مدراء الصندوق",
        expense_item: "بند المصروف",
        amount: "المبلغ",
        pct_of_aum: "% من حجم الأصول",
        from_tc: "من الشروط والأحكام",
        subscription_fee: "رسوم الاشتراك",
        redemption_fee: "رسوم الاسترداد",
        performance_fee: "رسوم الأداء",
        management_fees: "رسوم الإدارة",
        custody_fee: "رسوم الحفظ",
        audit_fee: "رسوم المراجعة",
        zakat_fee: "رسوم الزكاة",
        directors_fee: "مكافأة أعضاء مجلس الإدارة",
        cma_fee: "رسوم هيئة السوق المالية",
        tadawul_fee: "رسوم تداول",
        other_expenses: "مصروفات أخرى",
        total_expenses: "إجمالي المصروفات",
        after_1_year: "بعد سنة",
        after_5_years: "بعد 5 سنوات",
        after_10_years: "بعد 10 سنوات",
        fees_paid: "رسوم مدفوعة",
        fund_type_label: "النوع",
        inception_date: "تاريخ التأسيس",
        currency: "العملة",
        risk_level_label: "مستوى المخاطر",
        nav_frequency_label: "دورية احتساب صافي الأصول",
        min_subscription: "أدنى اشتراك",
        fund_manager_label: "مدير الصندوق",
        benchmark_label: "المؤشر المرجعي",
        latest_annual_report: "آخر تقرير",
        total_income: "إجمالي الدخل",
        total_liabilities: "إجمالي الالتزامات",
        net_asset_value_label: "صافي قيمة الأصول",
        units_in_issue: "الوحدات المصدرة",
        alpha_label: "الأفضلية مقابل السوق",
        sharpe_ratio: "العائد مقابل المخاطر",
        r_squared: "معامل التحديد R²",
        period_1m: "شهر",
        since_inception: "منذ التأسيس",
        actual_expenses_base: "المصروفات الفعلية",
        holdings_tab: "الحيازات",
        financials_tab: "البيانات المالية",
        fund_manager_label: "مدير الصندوق",
        board_members: "أعضاء مجلس الإدارة",
        shariah_advisors: "المستشارون الشرعيون",
        fund_financials_base: "البيانات المالية للصندوق",
        back: "رجوع",
        yes: "نعم",
        no: "لا",
        // Fund Detail — dynamic JS labels
        as_of: "بتاريخ",
        period: "الفترة",
        return_label: "العائد",
        relative_vs_peers: "نسبي (مقارنة بالنظراء)",
        period_3m: "3 أشهر",
        period_6m: "6 أشهر",
        period_1y: "سنة",
        period_3y: "3 سنوات (سنوي)",
        period_5y: "5 سنوات (سنوي)",
        peer_avg: "متوسط النظراء",
        fund_ter: "نسبة مصروفات الصندوق",
        of_initial: "من الاستثمار الأولي",
        sharpe_ratio_5y: "العائد مقابل المخاطر (5 سنوات)",
        fof_notice_title: "صندوق صناديق",
        fof_notice: "يستثمر هذا الصندوق في صناديق أخرى. نسبة المصروفات والتكاليف المعروضة تعكس فقط التكاليف المباشرة لهذا الصندوق ولا تشمل رسوم الصناديق الأساسية التي يستثمر فيها.",
        historical_returns: "العوائد التاريخية",
        screener: "الفرز",
        valuation_snapshot: "نظرة على التقييم",
        governance_tracker: "مؤشر الحوكمة",
        footer_snapshot: "نظرة على التقييم",
        fund_cost_calculator: "حاسبة التكاليف",
        back_link: "← نظرة عامة على السوق",
        download_factsheet: "تحميل ملخص الأداء (PDF)",
        settings: "الإعدادات",
        watchlist: "قائمة المتابعة",
        follow: "متابعة",
        following: "مُتابَع",
        unfollow: "إلغاء المتابعة",
        watchlist_empty: "لم تتابع أي شركة بعد.",
        watchlist_empty_hint: "استخدم زر ☆ متابعة في صفحة أي شركة لإضافتها هنا.",
        watchlist_limit: "شركات في الباقة المجانية",
        fund_watchlist_empty: "لم تتابع أي صندوق بعد.",
        fund_watchlist_empty_cta: "تصفح الصناديق وابدأ بمتابعة ما يهمك.",
        browse_funds: "تصفح الصناديق",
        remove: "إزالة",
        added_at: "أُضيف",
        ticker: "الرمز",
        company: "الشركة",
        roic: "العائد على رأس المال",

        // Company Hero
        current_price: "السعر الحالي",
        fair_value: "تقدير النموذج",
        upside: "الفرق عن السعر",
        speculative: "--",

        // Metrics
        beta: "معامل بيتا",
        de_ratio: "الدين / حقوق الملكية",
        cost_of_equity: "تكلفة حقوق الملكية",
        wacc: "WACC",
        market_cap: "القيمة السوقية",
        enterprise_value: "قيمة المنشأة",
        shares_outstanding: "الأسهم القائمة",
        sector: "القطاع",
        load_error: "تعذر تحميل البيانات.",
        retry: "إعادة المحاولة",
        skip_to_content: "تخطّي إلى المحتوى",
        latest_filing: "آخر تقرير",

        // Valuation Multiples
        pe_ratio: "مكرر الربحية",
        pb_ratio: "السعر / القيمة الدفترية",
        div_yield: "عائد التوزيعات",
        ev_ebitda: "EV/EBITDA",
        ev_sales: "EV/Sales",
        profit_margin: "هامش الربح",
        payout_ratio: "نسبة توزيع الأرباح",

        // Financials Table
        metric: "المؤشر",
        revenue: "الإيرادات",
        ebit: "*الربح التشغيلي",
        ebitda: "*الأرباح قبل الفوائد والضرائب والإهلاك والإطفاء (EBITDA)",
        net_income: "صافي الربح",
        fcff: "*التدفقات النقدية الحرة (FCFF)",
        total_assets: "إجمالي الأصول",
        total_debt: "*إجمالي الديون",
        total_equity: "حقوق الملكية",
        capex: "المصروفات الرأسمالية",
        cash: "النقد",
        dividends: "التوزيعات",
        working_capital: "رأس المال العامل",
        depreciation: "الإهلاك والإطفاء",
        interest_expense: "تكاليف التمويل",
        nopat: "*صافي الربح التشغيلي بعد الضريبة",
        invested_capital: "*رأس المال المستثمر",
        ebit_reported: "الربح التشغيلي المُعلن",
        nr_adjustment: "تعديل البنود غير المتكررة",
        adjusted_metrics_note: "مؤشرات محسوبة أو معدلة.",

        // Bank Financials
        net_special_commission_income: "صافي دخل العمولات الخاصة",
        total_operating_income: "إجمالي الدخل التشغيلي",
        provision_for_credit_losses: "مخصص خسائر الائتمان",
        operating_profit: "الربح التشغيلي",
        total_operating_expenses: "إجمالي المصاريف التشغيلية",
        ppop: "الربح التشغيلي قبل المخصصات (PPOP)",
        loans_net: "القروض والسلف (صافي)",
        customer_deposits: "ودائع العملاء",
        nim: "هامش صافي العمولات الخاصة",
        cost_to_income: "نسبة التكلفة إلى الدخل",
        roe_ratio: "العائد على حقوق الملكية (ROE)",
        roa: "العائد على الأصول",
        loan_to_deposit: "نسبة القروض إلى الودائع",
        price_to_ppop: "السعر / PPOP",
        price_to_deposits: "السعر / الودائع",
        operating_income_ttm: "الدخل التشغيلي (آخر 12 شهر)",

        // Insurance Financials
        insurance_revenue: "إيرادات التأمين",
        gross_written_premiums: "إجمالي الأقساط المكتتبة",
        net_earned_premiums: "صافي الأقساط المكتسبة",
        net_claims_incurred: "صافي المطالبات المتكبدة",
        net_underwriting_income: "صافي دخل الاكتتاب",
        investment_income: "دخل الاستثمار",
        insurance_liabilities: "التزامات التأمين",
        combined_ratio: "النسبة المجمعة",
        loss_ratio: "نسبة الخسائر",
        price_to_gwp: "السعر / إجمالي الأقساط",
        price_to_insurance_revenue: "السعر / إيرادات التأمين",
        net_earned_premiums_ttm: "صافي الأقساط المكتسبة (آخر 12 شهر)",

        // Bank/Insurance label overrides
        roe_label: "العائد على حقوق الملكية",
        roe_sub: "العائد على حقوق الملكية",
        equity_based_growth_sub: "مبني على حقوق الملكية",

        // Repurposed hero card labels (banks/insurance)
        roe_ke_gap_label: "خلق القيمة من حقوق الملكية",
        roe_ke_gap_sub: "الفارق بين العائد على حقوق الملكية وتكلفتها",
        price_to_ppop_label: "عائد الأرباح",
        price_to_ppop_sub: "نسبة السعر إلى الربح التشغيلي قبل المخصصات",
        price_to_insurance_revenue_label: "تسعير إيرادات التأمين",
        price_to_insurance_revenue_sub: "نسبة السعر إلى إيرادات التأمين (المعيار 17)",
        nim_label: "هامش صافي العمولات الخاصة",
        cost_income_label: "نسبة التكلفة إلى الدخل",
        combined_ratio_label: "النسبة المجمعة",
        loss_ratio_label: "نسبة الخسائر",

        // Bank health metrics (Risk Profile)
        ldr_label: "القروض / الودائع",
        ldr_sub: "استقرار التمويل",
        casa_label: "نسبة CASA",
        casa_sub: "التمويل منخفض التكلفة",
        ecl_label: "تغطية الخسائر الائتمانية",
        ecl_sub: "كفاية المخصصات",
        car_label: "كفاية رأس المال",
        car_sub: "إجمالي نسبة كفاية رأس المال",
        npl_label: "نسبة القروض المتعثرة",
        npl_sub: "القروض المتعثرة",

        // Insurance health metrics (Risk Profile)
        combined_ratio_sub: "كفاءة الاكتتاب",
        loss_ratio_sub: "المطالبات / الأقساط",
        expense_ratio_label: "نسبة المصاريف",
        expense_ratio_sub: "المصاريف التشغيلية / الأقساط",
        solvency_margin_label: "هامش الملاءة المالية",
        solvency_margin_sub: "كفاية رأس المال",
        retention_ratio_label: "نسبة الاحتفاظ",
        retention_ratio_sub: "تقدير من الميزانية العمومية",

        // Industry table - bank columns
        asset_quality_capital: "جودة الأصول ورأس المال",
        npl_pct: "% القروض المتعثرة",
        casa_pct: "% CASA",
        cet1_pct: "% CET1",

        // Tabs
        overview: "نظرة عامة",
        valuation: "المؤشرات الرئيسية",
        financials: "البيانات المالية",
        financial_highlights: "أبرز المؤشرات المالية",
        governance: "الحوكمة",
        stock_performance: "أداء السهم",
        return_1y: "سنة واحدة",
        chart: "الرسم البياني",
        company_profile: "نبذة عن الشركة",
        stock_screener: "فرز الأسهم",
        
        // Research Hub
        research_headline: "الأبحاث",
        research_subtitle: "أبحاث سوق الأسهم السعودي المستقلة والمبنية على البيانات.",

        // Stock Performance Tab
        trading_activity: "نشاط التداول",
        liquidity_volatility_1y: "السيولة والتذبذب (سنة)",
        adv_1y: "متوسط حجم التداول اليومي (سنة)",
        avg_daily_volume: "متوسط حجم التداول اليومي (أسهم)",
        volatility_1y: "التذبذب (سنة)",
        annualized_std_dev: "الانحراف المعياري السنوي",
        historical_returns: "العوائد التاريخية",
        total_return_relative: "العائد الإجمالي والنسبي مقارنة بالقطاع",
        period: "الفترة",
        return_label: "العائد",
        relative_vs_sector: "نسبي (مقابل القطاع)",
        period_3m: "3 أشهر",
        period_6m: "6 أشهر",
        period_1y: "سنة",
        period_3y: "3 سنوات",
        period_5y: "5 سنوات",

        // Governance
        governance_issues: "مخاطر الحوكمة",
        governance_considerations: "اعتبارات الحوكمة المحتملة",
        no_governance_issues: "لم تُرصد أي ملاحظات على الحوكمة",
        materiality_score: "الأهمية النسبية",
        mitigating_factors: "عوامل التخفيف",
        government_entity: "جهة حكومية",
        overall_risk: "المخاطر الإجمالية",

        // Story
        business_summary: "ملخص النشاط",
        the_story: "القصة الاستثمارية",
        source: "المصدر",

        // Risk (de_ratio, roic, beta defined above — these are additional keys)
        debt_equity: "الدين / حقوق الملكية",

        // Metric Subtitles
        fundamental_growth_sub: "متوسط 5 سنوات",
        roic_sub: "متوسط 5 سنوات",
        beta_sub: "حساسية السوق",
        cost_of_equity_sub: "العائد المطلوب على الملكية",
        profit_margin_sub: "صافي الربح / الإيرادات",
        div_yield_sub: "آخر 12 شهراً",
        payout_ratio_sub: "التوزيعات / صافي الربح",

        // Section Headers
        performance: "الأداء",
        returns_distributions: "العوائد والتوزيعات",
        growth_profitability_context: "سياق النمو والربحية",
        risk_profile: "ملف المخاطر",
        cost_funding_leverage: "تكلفة التمويل والرافعة المالية",
        risk_context: "سياق المخاطر",
        market_pricing: "تسعير السوق",
        what_market_paying: "ما يدفعه السوق اليوم",
        bottom_line: "الخلاصة",
        fundamental_growth: "معدل النمو المستدام",
        implied_return_irr: "العائد الضمني (IRR)",
        reverse_dcf_price: "تقدير النموذج العكسي عند السعر",
        intrinsic_value_dcf: "تقدير التدفقات النقدية التاريخية",
        vs_current_price: "مقابل السعر الحالي",
        price_book: "السعر / القيمة الدفترية",
        price_earnings: "مكرر الربحية",

        // Quality Radar + Health Scores (Feature F)
        qr_title: "رادار الجودة",
        qr_subtitle: "موقع الشركة مقارنةً بنظرائها في القطاع وفق مؤشرات أساسية قابلة للقياس.",
        qr_axis_value: "القيمة",
        qr_axis_growth: "النمو",
        qr_axis_profitability: "الربحية",
        qr_axis_health: "المتانة المالية",
        qr_axis_dividend: "التوزيعات",
        qr_piotroski: "الصحة المالية",
        qr_piotroski_sub: "قوة أساسية في الربحية والمديونية والكفاءة",
        qr_altman: "متانة المركز المالي",
        qr_altman_sub: "قدرة المركز المالي على تحمّل الصدمات",
        qr_eq: "جودة الأرباح",
        qr_eq_sub: "فحص إحصائي لجودة الأرباح المُعلنة",
        qr_foot: "النسب المئوية محسوبة مقابل نظراء القطاع وفق نسب قابلة للقياس. تُستكمل المؤشرات مع معالجة القوائم السنوية الجديدة؛ \"غير متاح\" تعني عدم كفاية البيانات بعد.",
        qr_zone_safe: "آمن",
        qr_zone_grey: "منطقة رمادية",
        qr_zone_distress: "تعثر",
        qr_flag_clean: "سليمة",
        qr_flag_watch: "للمراقبة",
        qr_flag_elevated: "مرتفعة",
        qr_na: "غير متاح",
        health_quality_group: "الصحة والجودة",
        piotroski_f: "الصحة المالية",
        altman_zone: "المتانة",
        altman_z: "درجة المتانة",
        radar_health: "مؤشر المتانة",
        radar_value: "مؤشر القيمة",
        radar_growth: "مؤشر النمو",
        radar_profitability: "مؤشر الربحية",
        radar_dividend: "مؤشر التوزيعات",
        // Feature E: What Changed card
        we_title: "ما الذي تغيّر",
        we_since: "منذ",
        we_new_financials: "تم إدراج بيانات مالية جديدة",
        lbl_growth: "معدل النمو",
        net_margin: "هامش صافي الربح",

        // Key Value Metrics
        roic_wacc_gap: "خلق القيمة",
        roic_vs_wacc_sub: "العائد الفائض على رأس المال",
        ev_fcff_label: "فترة استرداد التدفقات النقدية",
        ev_fcff_sub: "سنوات التدفقات النقدية لتغطية قيمة المنشأة",

        // Industry
        industry_analysis: "تحليل القطاع",
        companies: "شركات",

        // Time
        ttm: "آخر 12 شهر",
        fiscal_year_end: "نهاية السنة المالية",
        last_updated: "آخر تحديث",

        // Actions
        loading: "جاري التحميل...",
        no_data: "لا توجد بيانات",
        error: "خطأ في تحميل البيانات",

        // Screener
        stock_screener_title: "فرز الأسهم",
        filter_companies_desc: "تصفية الشركات حسب القطاع ومؤشرات التقييم",
        sector_filter: "القطاع",
        all_sectors: "جميع القطاعات",
        display_columns: "الأعمدة المعروضة",
        columns_hint: "الرمز والاسم والقطاع دائماً ظاهرة",
        valuation_group: "التقييم",
        risk_cost_group: "المخاطر والتكلفة",
        profitability_group: "الربحية",
        range_filters: "مرشحات النطاق",
        clear_filters: "مسح المرشحات",
        apply_filters: "تطبيق المرشحات",

        // Fund Screener
        fund_screener: "فرز الصناديق",
        fund_screener_title: "فرز الصناديق",
        filter_funds_desc: "تصفية الصناديق حسب الفئة ومؤشرات الأداء",
        category_filter: "الفئة",
        all_categories: "جميع الفئات",
        fund_columns_hint: "اسم الصندوق والفئة دائماً ظاهرة",
        fund_name: "الصندوق",
        ter: "نسبة المصروفات",
        fees: "الرسوم",
        funds_found: "صناديق",
        fair_value: "تقدير النموذج",
        upside: "الفرق عن السعر",
        wacc: "WACC",
        growth: "النمو",

        // Industry Page
        comparing_companies: "مقارنة الشركات في هذا القطاع",
        comparing_industries: "مقارنة أداء القطاعات والمؤشرات عبر السوق السعودي",
        industry_performance: "أداء القطاعات (معياري)",
        revenue_market_share: "حصة الإيرادات السوقية (آخر 12 شهر)",
        stock_performance_normalized: "أداء السهم (معياري)",
        btn_3m: "3 أشهر",
        btn_1y: "سنة",
        ev_comparison: "مقارنة قيمة المنشأة",
        market_cap_comparison: "مقارنة القيمة السوقية",
        detailed_metrics: "مقارنة المؤشرات التفصيلية",
        company: "الشركة",
        multiples: "المضاعفات",
        returns: "العوائد",
        risk: "المخاطر",
        gov_score: "نقاط الحوكمة",

        // Homepage Update Tracker
        next_update: "التحديث القادم...",
        weekly_updates: "تحديثات في أول أحد من كل شهر",
        latest_analysis: "اطلع على آخر التحليلات...",
        countdown_days: "أيام",
        countdown_hours: "ساعات",
        countdown_min: "دقيقة",
        countdown_sec: "ثانية",
        last_update_label: "آخر تحديث",
        companies_tracked: "شركة تحت التغطية",

        // Valuation Cards
        fair_value_label: "تقدير النموذج",
        upside_downside: "الفرق عن السعر",
        implied_return: "العائد الضمني (IRR)",
        intrinsic_value_dcf: "تقدير التدفقات النقدية التاريخية",
        vs_current_price: "مقابل السعر الحالي",
        reverse_dcf_at_price: "تقدير النموذج العكسي عند السعر",
        sar_share: "SAR / سهم",
        model_estimate_footnote: "بناءً على نموذج تقييم التدفقات النقدية التاريخية",
        model_disclaimer: "البيانات مبنية على التقارير المالية وبيانات السوق. المؤشرات المحتسبة تقديرية.",
        as_of: "بتاريخ",

        // Settings Page
        preferences: "التفضيلات",
        dark_mode: "الوضع المظلم",
        dark_mode_desc: "التبديل بين المظهر الفاتح والداكن.",
        language: "اللغة / Language",
        language_desc: "عرض المحتوى بالعربية أو الإنجليزية.",
        compact_view: "عرض مُكثّف",
        compact_view_desc: "تقليل المسافات لعرض بيانات أكثر كثافة.",
        newsletter: "النشرة البريدية",
        newsletter_desc: "استلم تحديثات عن الشركات المُضافة حديثاً ورؤى السوق.",
        factory_reset: "إعادة الضبط",
        factory_reset_desc: "مسح جميع الإعدادات والسجلات المحلية. لا يمكن التراجع.",
        reset_application: "إعادة ضبط التطبيق",
        back_to_dashboard: "→ العودة للوحة الرئيسية",
        account: "الحساب",
        referral_program: "برنامج الإحالة",
        referral_title: "أهدِ شهراً مجانياً من باقة Pro، واحصل على شهرٍ مثله!",
        referral_desc: "شارك منصة أصول ريسيرش مع مستثمرين آخرين. وعند تسجيل صديقك عبر رابطك الخاص، يحصل كلٌّ منكما على شهر كامل من ميزات Pro المدفوعة مجاناً!",
        referral_link_label: "رابط الإحالة الخاص بك",
        copy_link: "نسخ الرابط",
        copied: "تم النسخ!",

        // Checkout Page
        checkout_title: "الترقية إلى برو",
        checkout_desc: "أكمل اشتراكك لفتح أداة فرز الأسهم المتقدمة وتوسيع قائمة المتابعة. تطوير السوق المالي يبدأ من وعي المستثمر.",
        checkout_loading: "جاري تحميل الدفع...",
        back_to_settings: "العودة للإعدادات",

        // Upgrade Modal
        upgrade_title: "تطوير السوق المالي يبدأ من وعي المستثمر",
        upgrade_desc: "انضم للرؤية — افتح أداة فرز الأسهم المتقدمة ووسّع قائمة المتابعة لأكثر من 5 شركات. فقط 25 ريال شهرياً.",
        upgrade_price: "25",
        upgrade_currency: "ريال/شهرياً",
        upgrade_trial: "إلغاء في أي وقت",
        upgrade_start: "اشترك الآن",
        upgrade_later: "لاحقاً",

        // Footer & Legal
        footer_contact: "تواصل معنا",
        footer_disclaimer: "للأغراض المعلوماتية فقط. ليست نصيحة استثمارية.",
        footer_terms_link: "الشروط والأحكام",
        footer_research: "الأبحاث",
        nav_companies: "الشركات",
        nav_funds: "الصناديق",
        nav_research: "الأبحاث",
        nav_tools: "الأدوات",
        tools_hub: "مركز الأدوات",
        nav_about: "من نحن",
        footer_calculator: "حاسبة تكاليف الصناديق الاستثمارية",
        footer_companies: "الشركات",
        footer_funds: "الصناديق",
        footer_terms: "الشروط والأحكام",

        // Login / Sign-up
        login_signin_title: "تسجيل الدخول إلى حسابك",
        login_signup_title: "إنشاء حساب مجاني",
        login_reset_title: "إعادة تعيين كلمة المرور",
        login_fullname: "الاسم الكامل",
        login_fullname_placeholder: "اسمك",
        login_email: "البريد الإلكتروني",
        login_password: "كلمة المرور",
        login_signin_btn: "تسجيل الدخول",
        login_signup_btn: "إنشاء حساب",
        login_reset_btn: "إرسال رابط إعادة التعيين",
        login_forgot: "هل نسيت كلمة المرور؟",
        login_no_account: "ليس لديك حساب؟",
        login_create: "أنشئ حسابًا",
        login_has_account: "لديك حساب بالفعل؟",
        login_remember: "تتذكر كلمة المرور؟",
        login_signup_success: "تم إنشاء الحساب! تحقق من بريدك للتأكيد، ثم سجّل الدخول.",
        login_reset_success: "تحقق من بريدك لرابط إعادة تعيين كلمة المرور.",
        login_error_generic: "حدث خطأ. يرجى المحاولة مرة أخرى.",
        login_error_exists: "يوجد حساب بهذا البريد الإلكتروني بالفعل.",
        login_error_invalid: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
        login_error_unconfirmed: "يرجى تأكيد بريدك الإلكتروني أولاً. تحقق من بريدك لرابط التأكيد.",
        login_error_rate: "محاولات كثيرة جداً. يرجى الانتظار لحظة والمحاولة مرة أخرى.",
        login_error_weakpw: "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.",
        login_error_bademail: "يرجى إدخال بريد إلكتروني صحيح.",
        login_error_network: "مشكلة في الاتصال. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.",
        login_error_samepw: "يجب أن تختلف كلمة المرور الجديدة عن القديمة.",
        login_name_required: "يرجى إدخال اسمك.",
        login_tos_agree: "أوافق على",
        login_tos_link: "الشروط والأحكام",
        login_tos_required: "يجب الموافقة على الشروط والأحكام.",
        login_newsletter: "الاشتراك في النشرة البريدية لتحديثات السوق",
        login_newsletter_required: "الاشتراك في النشرة البريدية مطلوب.",
        terms_title: "الشروط والأحكام",
        terms_last_updated: "آخر تحديث",
        terms_purpose_title: "الغرض وطبيعة المحتوى",
        terms_purpose_text: "منصة Usool Research (\"المنصة\") هي أداة للبحث المالي وتجميع البيانات مصممة لمساعدة المستخدمين على فهم الشركات المدرجة في السوق المالية السعودية (تداول). تقوم المنصة بتنظيم وتلخيص وتحليل البيانات المالية المتاحة للجمهور لدعم اتخاذ القرارات المستنيرة.",
        terms_purpose_text2: "جميع المحتوى على هذه المنصة، بما في ذلك على سبيل المثال لا الحصر التقديرات والدرجات والمقاييس والسرديات والتحليلات، مقدم للأغراض المعلوماتية والتعليمية فقط. لا يشكل هذا المحتوى نصيحة استثمارية أو مالية أو توصية بشراء أو بيع أو الاحتفاظ بأي ورقة مالية.",
        terms_cma_title: "الإفصاح التنظيمي (هيئة السوق المالية)",
        terms_cma_text: "هذه المنصة غير مرخصة أو مصرح لها من قبل هيئة السوق المالية السعودية (CMA) لتقديم استشارات استثمارية أو خدمات تخطيط مالي أو توصيات بالأوراق المالية.",
        terms_cma_text2: "نحن لسنا مستشارًا استثماريًا مسجلاً أو وسيطًا ماليًا أو مؤسسة سوق مال (CMI). التحليلات والتقديرات المعروضة هي نماذج حسابية مبنية على بيانات متاحة للجمهور ولا ينبغي تفسيرها كتوصيات استثمارية مهنية.",
        terms_cma_text3: "يجب على المستخدمين استشارة مستشار مالي مرخص من هيئة السوق المالية قبل اتخاذ أي قرارات استثمارية.",
        terms_accuracy_title: "دقة البيانات والقيود",
        terms_accuracy_text: "على الرغم من سعينا لتوفير معلومات دقيقة وفي الوقت المناسب، نحن لا نقدم أي ضمانات بشأن دقة أو اكتمال أو توقيت أي بيانات معروضة على هذه المنصة. البيانات المالية مستمدة من الإفصاحات العامة وقد تحتوي على أخطاء أو نقص أو تأخيرات.",
        terms_accuracy_text2: "مؤشرات الأداء السابقة والبيانات التاريخية ليست دليلاً على النتائج المستقبلية. تقديرات النموذج مبنية على نماذج لها افتراضات وقيود متأصلة.",
        terms_responsibility_title: "مسؤولية المستخدم",
        terms_responsibility_text: "باستخدام هذه المنصة، أنت تقر بأنك المسؤول الوحيد عن قراراتك الاستثمارية. توافق على إجراء بحثك المستقل والعناية الواجبة قبل اتخاذ أي استثمار.",
        terms_responsibility_text2: "المنصة هي أداة لمساعدة بحثك، وليست بديلاً عن المشورة المالية المهنية. استخدام هذه المنصة على مسؤوليتك الخاصة.",
        terms_liability_title: "تحديد المسؤولية",
        terms_liability_text: "إلى أقصى حد يسمح به القانون، لن تكون منصة Usool Research ومشغلوها مسؤولين عن أي أضرار مباشرة أو غير مباشرة أو عرضية أو تبعية أو عقابية ناشئة عن استخدامك أو عدم قدرتك على استخدام هذه المنصة.",
        terms_liability_text2: "يشمل ذلك، على سبيل المثال لا الحصر، أي خسائر ناتجة عن قرارات استثمارية اتخذت بناءً على معلومات تم الحصول عليها من هذه المنصة.",
        terms_ip_title: "الملكية الفكرية",
        terms_ip_text: "جميع المحتوى الأصلي والتحليلات والسرديات ومنهجيات التقييم وتصميمات واجهة المستخدم على هذه المنصة ملكية خاصة. يُحظر النسخ أو التوزيع أو الاستخدام التجاري غير المصرح به لهذا المحتوى دون موافقة خطية صريحة.",
        terms_privacy_title: "الخصوصية",
        terms_privacy_text: "نحن نحترم خصوصيتك. أي معلومات شخصية يتم جمعها من خلال تسجيل الحساب أو تحليلات الاستخدام تُستخدم فقط لتحسين تجربة المنصة. نحن لا نبيع البيانات الشخصية لأطراف ثالثة.",
        terms_changes_title: "التغييرات على الشروط",
        terms_changes_text: "نحتفظ بالحق في تعديل هذه الشروط والأحكام في أي وقت. يعتبر الاستمرار في استخدام المنصة بعد أي تغييرات قبولاً للشروط المعدلة.",

        // ─── مختبر المحفظة (Portfolio Lab) ───
        portfolio_lab: "مختبر المحفظة",
        pl_title: "مختبر المحفظة",
        pl_subtitle: "كوّن سلة من الأسهم المدرجة في تداول واستعرض ملف المخاطر التاريخي الوصفي لها مقارنةً بالسوق.",
        pl_build_heading: "بناء السلة",
        pl_build_sub: "ابدأ من قائمة متابعتك أو من قطاع، ثم أضف أو احذف الأسماء. يُطبَّق الترجيح تلقائياً.",
        pl_analyze_watchlist: "تحليل قائمة متابعتي",
        pl_starter_watchlist: "قائمة متابعتي",
        pl_starter_sector: "ترجيح متساوٍ لقطاع",
        pl_starter_blue: "عينة من الشركات الكبرى",
        pl_starters_label: "نقاط بداية",
        pl_starters_note: "نقاط بداية جاهزة يمكنك تعديلها.",
        pl_search_placeholder: "أضف شركة بالاسم أو الرمز…",
        pl_basket: "السلة",
        pl_basket_empty: "لم تتم إضافة أي شركات بعد. أضف شركات من الأعلى أو حمّل قائمة متابعتك.",
        pl_clear_basket: "مسح",
        pl_holdings_count: "اسم",
        pl_weighting: "الترجيح",
        pl_weighting_equal: "متساوٍ",
        pl_weighting_cap: "حسب القيمة السوقية",
        pl_weighting_invvol: "عكس التذبذب",
        pl_window: "الفترة",
        pl_window_max: "الأقصى",
        pl_window_5y: "5 سنوات",
        pl_window_3y: "3 سنوات",
        pl_window_1y: "سنة",
        pl_scale_amount: "المبلغ الابتدائي (ريال)",
        pl_analyze: "تحليل السلة",
        pl_analyzing: "جارٍ التحليل…",
        pl_select_sector: "اختر قطاعاً",
        pl_min_holdings: "أضف اسمين على الأقل للتحليل.",
        pl_insufficient_holdings: "أضف اسمين على الأقل لهما سجل أسعار قابل للاستخدام.",
        pl_insufficient_overlap: "لا تشترك هذه الأسماء في سجل تاريخي كافٍ للتحليل.",
        pl_no_price_data: "لا يوجد سجل أسعار لهذه الأسماء.",
        pl_already_added: "موجود بالفعل في سلتك.",
        pl_error: "تعذّر تحليل هذه السلة. يرجى المحاولة مرة أخرى.",
        pl_view_planner: "عرض مبسّط",
        pl_view_analyst: "عرض تفصيلي",
        pl_results_heading: "لوحة المخاطر",
        pl_window_label: "الفترة المحلَّلة",
        pl_surviving: "الأسماء المشمولة",
        pl_missing: "المستبعَدة (لا يوجد تاريخ كافٍ)",
        pl_vs_benchmark: "مقابل السوق الكلي",
        pl_benchmark_name: "السوق الكلي (عائد إجمالي)",
        pl_portfolio: "المحفظة",
        // Metric labels
        pl_cagr: "العائد السنوي المركّب",
        pl_total_return: "إجمالي العائد",
        pl_volatility: "التذبذب",
        pl_max_drawdown: "أقصى انخفاض",
        pl_recovery_days: "مدة التعافي",
        pl_beta: "بيتا",
        pl_alpha: "الأفضلية مقابل السوق",
        pl_sharpe: "العائد مقابل المخاطر",
        pl_sortino: "العائد مقابل مخاطر الهبوط",
        pl_var_95: "القيمة المعرّضة للخطر (95%)",
        pl_var_99: "القيمة المعرّضة للخطر (99%)",
        pl_cvar_95: "القيمة المشروطة المعرّضة للخطر (95%)",
        pl_avg_correlation: "متوسط الارتباط",
        pl_hhi: "التركّز (HHI)",
        pl_effective_n: "العدد الفعّال للأسماء",
        pl_days: "يوم",
        // Planner cards
        pl_planner_growth: "كيف تحرّكت",
        pl_planner_growth_sub: "النمو السنوي للسلة مقارنةً بالسوق العام خلال الفترة.",
        pl_planner_swings: "حجم التذبذب",
        pl_planner_swings_sub: "التباين من سنة لأخرى. الأعلى يعني تقلبات أكبر.",
        pl_planner_worst: "أسوأ فترة",
        pl_planner_worst_sub: "أكبر انخفاض من القمة إلى القاع خلال الفترة.",
        pl_planner_market: "التحرّك مع السوق",
        pl_planner_market_sub: "بيتا قريبة من 1 تعني تحركاً موازياً للسوق تقريباً، وفوق 1 تعني حساسية أعلى.",
        // Charts
        pl_growth_chart_title: "نمو المبلغ الابتدائي",
        pl_growth_chart_sub: "القيمة التي كان سيبلغها المبلغ الابتدائي، بناءً على الأسماء المدرجة حالياً.",
        pl_drawdown_chart_title: "منحنى الانخفاض",
        pl_drawdown_chart_sub: "الانخفاض عن القمة السابقة عبر الزمن.",
        pl_composition_title: "المكوّنات",
        pl_composition_sub: "الأوزان المطبَّقة لكل اسم.",
        pl_sector_mix_title: "توزيع القطاعات",
        pl_correlation_title: "الارتباط",
        pl_correlation_sub: "مدى تحرّك العوائد اليومية للأسماء معاً.",
        pl_quality_title: "بصمة الجودة",
        pl_quality_sub: "متوسط الملف الوصفي للأسماء مقارنةً بنظرائها في القطاع.",
        pl_quality_piotroski: "متوسط الصحة المالية",
        pl_quality_scored: "الأسماء المقيَّمة",
        pl_quality_altman: "مناطق المتانة",
        pl_quality_earnings: "مؤشرات جودة الأرباح",
        // Survivorship + compliance
        pl_survivorship_banner: "محسوبة على الأسماء المدرجة حالياً فقط، والأداء التاريخي لا يُعدّ مؤشراً على النتائج المستقبلية.",
        pl_metrics_unavailable: "بعض المقاييس تحتاج تداخلاً أطول مع المؤشر وتظهر كـ —.",
        pl_not_advice: "مخاطر تاريخية وصفية، وليست نصيحة استثمارية.",
        pl_zone_safe: "آمنة",
        pl_zone_grey: "رمادية",
        pl_zone_distress: "متعثرة",
        pl_flag_clean: "سليمة",
        pl_flag_watch: "للمراقبة",
        pl_flag_elevated: "مرتفعة",
        pl_na: "—",
        pl_remove: "إزالة"
    }
};

// Get current language from URL param (if present) or localStorage
function getCurrentLanguage() {
    const urlParams = new URLSearchParams(window.location.search);
    const urlLang = urlParams.get('lang');
    if (urlLang && (urlLang === 'ar' || urlLang === 'en')) {
        localStorage.setItem('language', urlLang);
        localStorage.setItem('usool_lang', urlLang);
        return urlLang;
    }
    return localStorage.getItem('usool_lang') || localStorage.getItem('language') || 'en';
}

// Get label for current language
function getLabel(key) {
    const lang = getCurrentLanguage();
    return LABELS[lang]?.[key] || LABELS['en']?.[key] || key;
}

// Industry display name mapping (EN + AR)
const INDUSTRY_NAMES = {
    en: {
        'Banks': 'Banks',
        'Energy': 'Energy',
        'Insurance': 'Insurance',
        'Materials': 'Materials',
        'REITs': 'REITs',
        'Transportation': 'Transportation',
        'Utilities': 'Utilities',
        'Telecommunication_Services': 'Telecom',
        'Diversified_Financials': 'Financials',
        'Real_Estate': 'Real Estate',
        "Real_Estate_Mgmt_and_Dev't": 'Real Estate',
        'Capital_Goods': 'Industrials',
        'Food_and_Staples_Retailing': 'Retail',
        'Food_Beverage_and_Tobacco': 'Food & Beverage',
        'Food_and_Beverages': 'Food & Beverage',
        'Consumer_Services': 'Consumer Services',
        'Consumer_Discretionary_Distribution_and_Retail': 'Consumer Retail',
        'Consumer_Durables_and_Apparel': 'Durables & Apparel',
        'Consumer_Staples_Distribution_and_Retail': 'Consumer Staples',
        'Media_and_Entertainment': 'Media',
        'Health_Care_Equipment_and_Svcs': 'Healthcare',
        'Health_Care_Equipment_and_Svc': 'Healthcare',
        'Pharma_Biotech_and_LifeSciences': 'Pharma',
        'Pharma,_Biotech_and_Life_Science': 'Pharma',
        'Software_and_Services': 'Technology',
        'Commercial_and_Professional_Svc': 'Professional Services',
        'Financial_Services': 'Financial Services',
        'Household_and_Personal_Products': 'Household Products',
    },
    ar: {
        'Banks': 'البنوك',
        'Energy': 'الطاقة',
        'Insurance': 'التأمين',
        'Materials': 'المواد',
        'REITs': 'الصناديق العقارية',
        'Transportation': 'النقل',
        'Utilities': 'المرافق',
        'Telecommunication_Services': 'الاتصالات',
        'Diversified_Financials': 'الخدمات المالية المتنوعة',
        'Real_Estate': 'العقارات',
        "Real_Estate_Mgmt_and_Dev't": 'العقارات',
        'Capital_Goods': 'السلع الرأسمالية',
        'Food_and_Staples_Retailing': 'تجارة التجزئة',
        'Food_Beverage_and_Tobacco': 'الأغذية والمشروبات',
        'Food_and_Beverages': 'الأغذية والمشروبات',
        'Consumer_Services': 'الخدمات الاستهلاكية',
        'Consumer_Discretionary_Distribution_and_Retail': 'التجزئة الاستهلاكية',
        'Consumer_Durables_and_Apparel': 'السلع المعمرة والملابس',
        'Consumer_Staples_Distribution_and_Retail': 'تجزئة السلع الأساسية',
        'Media_and_Entertainment': 'الإعلام والترفيه',
        'Health_Care_Equipment_and_Svcs': 'الرعاية الصحية',
        'Health_Care_Equipment_and_Svc': 'الرعاية الصحية',
        'Pharma_Biotech_and_LifeSciences': 'الأدوية',
        'Pharma,_Biotech_and_Life_Science': 'الأدوية',
        'Software_and_Services': 'التقنية',
        'Commercial_and_Professional_Svc': 'الخدمات المهنية',
        'Financial_Services': 'الخدمات المالية',
        'Household_and_Personal_Products': 'المنتجات المنزلية',
    }
};

// Get localized industry display name
function getIndustryName(sectorKey) {
    const lang = getCurrentLanguage();
    return INDUSTRY_NAMES[lang]?.[sectorKey]
        || INDUSTRY_NAMES['en']?.[sectorKey]
        || sectorKey.replace(/_/g, ' ');
}

// Fund category display name mapping (EN + AR)
const FUND_CATEGORY_NAMES = {
    en: {
        'EQUITY': 'Equity',
        'MONEY_MARKET': 'Money Market',
        'SUKUK': 'Sukuk & Fixed Income',
        'FIXED_INCOME': 'Fixed Income',
        'BALANCED': 'Balanced',
        'TRADE_FINANCE': 'Trade Finance',
        'REAL_ESTATE': 'Real Estate',
        'INDEX': 'Index',
        'IPO': 'IPO',
        'MULTI_ASSET': 'Multi-Asset',
        'COMMODITY': 'Commodity',
        'COMMODITIES': 'Commodities',
        'FUND_OF_FUNDS': 'Fund of Funds',
        'OTHER': 'Other',
        'DEBT_INSTRUMENTS': 'Debt Instruments',
        'CAPITAL_PROTECTION': 'Capital Protection',
        'FEEDER': 'Feeder',
    },
    ar: {
        'EQUITY': 'أسهم',
        'MONEY_MARKET': 'سوق النقد',
        'SUKUK': 'صكوك ودخل ثابت',
        'FIXED_INCOME': 'الدخل الثابت',
        'BALANCED': 'متوازن',
        'TRADE_FINANCE': 'تمويل التجارة',
        'REAL_ESTATE': 'عقاري',
        'INDEX': 'مؤشرات',
        'IPO': 'اكتتاب',
        'MULTI_ASSET': 'متعدد الأصول',
        'COMMODITY': 'سلع',
        'COMMODITIES': 'سلع',
        'FUND_OF_FUNDS': 'صندوق صناديق',
        'OTHER': 'أخرى',
        'DEBT_INSTRUMENTS': 'أدوات دين',
        'CAPITAL_PROTECTION': 'حماية رأس المال',
        'FEEDER': 'مغذّي',
    }
};

// Get localized fund category display name
function getFundCategoryName(categoryKey) {
    const lang = getCurrentLanguage();
    return FUND_CATEGORY_NAMES[lang]?.[categoryKey]
        || FUND_CATEGORY_NAMES['en']?.[categoryKey]
        || categoryKey.replace(/_/g, ' ');
}

// Governance enum translations (DB stores English enum values)
const GOV_ENUM_AR = {
    // category values
    'Tunneling': 'الاستحواذ على الموارد',
    'Propping': 'الدعم المتبادل',
    'Entrenchment': 'ترسيخ السيطرة',
    'Asset Risk': 'مخاطر الأصول',
    'Info Asymmetry': 'عدم تماثل المعلومات',
    // agency_conflict_type values
    'Principal-Principal': 'مساهم-مساهم',
    'Principal-Agent': 'مساهم-إدارة',
    // fallback
    'General': 'عام'
};

// Get localized enum value (for governance category/agency badges)
function getLocalizedEnum(englishValue) {
    if (!englishValue) return '';
    const lang = getCurrentLanguage();
    if (lang === 'ar' && GOV_ENUM_AR[englishValue]) {
        return GOV_ENUM_AR[englishValue];
    }
    return englishValue;
}

// Get text with Arabic fallback (for prose content from DB)
function getLocalizedText(englishText, arabicText) {
    const lang = getCurrentLanguage();
    if (lang === 'ar' && arabicText) {
        return arabicText;
    }
    return englishText || '';
}

// Apply RTL if Arabic
function applyLanguageDirection() {
    const lang = getCurrentLanguage();
    const el = document.documentElement;
    el.setAttribute('lang', lang);
    el.setAttribute('data-lang', lang);
    if (lang === 'ar') {
        el.setAttribute('dir', 'rtl');
        document.body.setAttribute('dir', 'rtl');
    } else {
        el.removeAttribute('dir');
        document.body.removeAttribute('dir');
    }
}

// Apply labels to all elements with data-i18n attribute
function applyLabels() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const label = getLabel(key);
        if (label && label !== key) {
            el.textContent = label;
        }
    });

    // Also update placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        const label = getLabel(key);
        if (label && label !== key) {
            el.placeholder = label;
        }
    });
}

// Inject language toggle into the top-header or nav-actions on every page
function injectLanguageToggle() {
    let header = document.querySelector('.top-header');
    let isNavActions = false;
    if (!header) {
        header = document.querySelector('.nav-actions');
        isNavActions = true;
    }
    if (!header) return;

    // Don't add if already present
    if (header.querySelector('.lang-toggle') || header.querySelector('#lang-toggle')) return;

    const lang = getCurrentLanguage();
    const btn = document.createElement('button');
    btn.className = 'lang-toggle';
    btn.title = lang === 'en' ? 'عربي' : 'English';
    btn.textContent = lang === 'en' ? 'عربي' : 'EN';
    btn.setAttribute('aria-label', 'Toggle language');

    // Style inline to avoid needing CSS changes across pages
    Object.assign(btn.style, {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '6px',
        padding: '6px 14px',
        fontSize: '13px',
        fontWeight: '600',
        color: 'var(--text-primary)',
        cursor: 'pointer',
        fontFamily: lang === 'en' ? "var(--font-arabic)" : "'Inter', sans-serif",
        transition: 'all 0.2s ease',
    });

    if (isNavActions) {
        if (lang === 'ar') {
            btn.style.marginLeft = '16px';
        } else {
            btn.style.marginRight = '16px';
        }
    } else {
        btn.style.marginLeft = 'auto';
    }

    btn.addEventListener('mouseenter', () => {
        btn.style.background = 'var(--accent)';
        btn.style.color = '#000';
        btn.style.borderColor = 'var(--accent)';
    });
    btn.addEventListener('mouseleave', () => {
        btn.style.background = 'var(--bg-card)';
        btn.style.color = 'var(--text-primary)';
        btn.style.borderColor = 'var(--border)';
    });

    btn.addEventListener('click', () => {
        const newLang = getCurrentLanguage() === 'en' ? 'ar' : 'en';
        localStorage.setItem('language', newLang);
        localStorage.setItem('usool_lang', newLang);
        location.reload();
    });

    if (isNavActions) {
        header.insertBefore(btn, header.firstChild);
    } else {
        header.appendChild(btn);
    }
}

// Apply compact mode from localStorage
function applyCompactMode() {
    if (localStorage.getItem('compact') === 'true') {
        document.body.classList.add('compact');
    } else {
        document.body.classList.remove('compact');
    }
}

// Apply saved theme from localStorage (prevent flash of wrong theme)
function applyTheme() {
    const saved = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
}

// Initialize language on page load
document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    applyCompactMode();
    applyLanguageDirection();
    applyLabels();
    injectLanguageToggle();
});
