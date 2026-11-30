<script lang="ts">
  const paperTitle = "Conch: Competitive Debate Analysis via Visualizing Clash Points and Hierarchical Strategies"
  const socialDescription = "An interactive visualization system for analyzing what is debated and how it is debated in competitive debates."
  const citation = `@ARTICLE{11264377,
  author={Chen, Qianhe and Wang, Yong and Yu, Yixin and Zhu, Xiyuan and Yu, Xuerou and Wang, Ran},
  journal={IEEE Transactions on Visualization and Computer Graphics}, 
  title={Conch: Competitive Debate Analysis via Visualizing Clash Points and Hierarchical Strategies}, 
  year={2026},
  volume={32},
  number={1},
  pages={944-954},
  keywords={Visualization;Layout;Interviews;Data visualization;Electronic mail;Spirals;Encoding;Visual analytics;Trees (botanical);Semantics;Competitive debate;debate analysis;clash point;visual analytics},
  doi={10.1109/TVCG.2025.3634629}
}`
</script>

<svelte:head>
  <title>{paperTitle}</title>
  <meta name="description" content="Conch is an interactive visualization system for analyzing competitive debates. It uses novel spiral visualizations to trace clash points and participant interactions, leveraging LLMs for deeper insights." />
  <link rel="author" href="mailto:qianhechen01@gmail.com" />
  <meta name="author" content="Qianhe Chen" />
  <link rel="author" href="mailto:yong-wang@ntu.edu.sg" />
  <meta name="author" content="Yong Wang" />
  <link rel="author" href="mailto:sakaaanayu@gmail.com" />
  <meta name="author" content="Yixin Yu" />
  <meta name="author" content="Xiyuan Zhu" />
  <meta name="author" content="Xuerou Yu" />
  <link rel="author" href="mailto:rex_wang@hust.edu.cn" />
  <meta name="author" content="Ran Wang" />
  <meta name="keywords" content="competitive debate,debate analysis,clash point,visual analytics,data visualization,argumentation,large language models,LLM,HCI,InfoVis" />
  <meta name="creator" content="Conch Research Team" />
  <meta name="publisher" content="Huazhong University of Science and Technology" />
  <meta property="og:title" content={paperTitle} />
  <meta property="og:description" content={socialDescription} />
  <meta property="og:site_name" content="Conch" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:image" content="/figures/teaser_1-3840.webp" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="600" />
  <meta property="og:image:alt" content="The user interface of Conch" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={paperTitle} />
  <meta name="twitter:description" content={socialDescription} />
  <meta name="twitter:image" content="/figures/teaser_1-3840.webp" />
  <script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "ScholarlyArticle",
  "name": "Conch: Competitive Debate Analysis via Visualizing Clash Points and Hierarchical Strategies",
  "headline": "Conch: Competitive Debate Analysis via Visualizing Clash Points and Hierarchical Strategies",
  "author": [
    {
      "@type": "Person",
      "name": "Qianhe Chen",
      "affiliation": {
        "@type": "Organization",
        "name": "Huazhong University of Science and Technology"
      }
    },
    {
      "@type": "Person",
      "name": "Yong Wang",
      "affiliation": {
        "@type": "Organization",
        "name": "Nanyang Technological University"
      }
    },
    {
      "@type": "Person",
      "name": "Yixin Yu",
      "affiliation": {
        "@type": "Organization",
        "name": "Huazhong University of Science and Technology"
      }
    },
    {
      "@type": "Person",
      "name": "Xiyuan Zhu",
      "affiliation": {
        "@type": "Organization",
        "name": "Huazhong University of Science and Technology"
      }
    },
    {
      "@type": "Person",
      "name": "Xuerou Yu",
      "affiliation": {
        "@type": "Organization",
        "name": "Huazhong University of Science and Technology"
      }
    },
    {
      "@type": "Person",
      "name": "Ran Wang",
      "affiliation": {
        "@type": "Organization",
        "name": "Huazhong University of Science and Technology"
      }
    }
  ],
  "abstract": "In-depth analysis of competitive debates is essential for participants to develop argumentative skills and refine strategies, and further improve their debating performance. However, manual analysis of unstructured and unlabeled textual records of debating is time-consuming and ineffective, as it is challenging to reconstruct contextual semantics and track logical connections from raw data. To address this, we propose Conch, an interactive visualization system that systematically analyzes both what is debated and how it is debated. In particular, we propose a novel parallel spiral visualization that compactly traces the multidimensional evolution of clash points and participant interactions throughout debate process. In addition, we leverage large language models with well-designed prompts to automatically identify critical debate elements such as clash points, disagreements, viewpoints, and strategies, enabling participants to understand the debate context comprehensively. Finally, through two case studies on real-world debates and a carefully-designed user study, we demonstrate Conch's effectiveness and usability for competitive debate analysis.",
  "keywords": "Competitive debate, debate analysis, clash point, visual analytics, data visualization, argumentation, large language models, LLM, HCI, InfoVis",
  "image": "/figures/teaser_1-3840.webp",
  "citation": "@article{}"
}
  </script>
</svelte:head>

<div data-route-page class="paper bg-slate-50 w-full min-h-screen text-gray-800 flex flex-col items-center py-12">

    <div class="max-w-5xl w-full px-4 sm:px-6 lg:px-8">

        <!-- Hero Section -->
        <header class="text-center mb-12">
            <h1 class="text-3xl md:text-4xl md:leading-10 font-bold text-gray-900 mb-4 tracking-tight leading-snug">
                <span class="italic font-semibold">Conch</span>: <span class="underline">Co</span>mpetitive
                Debate A<span class="underline">n</span>alysis via Visualizing <span class="underline">C</span>lash
                Points and <span class="underline">H</span>ierarchical Strategies
            </h1>
        </header>

        <!-- Authors Section -->
        <section class="mb-12">
            <h2 class="text-2xl font-bold text-center text-gray-900 mb-8">Authors</h2>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 sm:gap-x-8 gap-y-6 text-center wrap-anywhere max-w-4xl mx-auto">
                <div>
                    <p class="font-semibold">Qianhe Chen<sup>1</sup></p>
                    <a href="mailto:qianhechen01@gmail.com" class="text-sm text-blue-600 hover:underline">qianhechen01@gmail.com</a>
                </div>
                <div>
                    <p class="font-semibold">Yong Wang<sup>2</sup></p>
                    <a href="mailto:yong-wang@ntu.edu.sg" class="text-sm text-blue-600 hover:underline">yong-wang@ntu.edu.sg</a>
                </div>
                <div>
                    <p class="font-semibold">Yixin Yu<sup>1</sup></p>
                    <a href="mailto:sakaaanayu@gmail.com" class="text-sm text-blue-600 hover:underline">sakaaanayu@gmail.com</a>
                </div>
                <div><p class="font-semibold">Xiyuan Zhu<sup>1</sup></p></div>
                <div><p class="font-semibold">Xuerou Yu<sup>1</sup></p></div>
                <div>
                    <p class="font-semibold">Ran Wang<sup>1,3</sup> *</p>
                    <a href="mailto:rex_wang@hust.edu.cn" class="text-sm text-blue-600 hover:underline">rex_wang@hust.edu.cn</a>
                </div>
            </div>
            <div class="mt-8 text-center text-sm text-gray-600 space-y-1">
                <p><sup>1</sup> School of Journalism and Information Communication, Huazhong University of Science and Technology</p>
                <p><sup>2</sup> College of Computing and Data Science, Nanyang Technological University</p>
                <p><sup>3</sup> School of Future Technology, Huazhong University of Science and Technology</p>
                <p class="pt-2">* Corresponding author</p>
            </div>
        </section>

        <!-- Content Body -->
        <div class="bg-white rounded-2xl shadow-lg p-8 sm:p-10 space-y-12">

            <!-- Demo Video Section -->
            <section>
                <h2 class="text-2xl font-bold text-gray-900 mb-4">Demo Video</h2>
                <div class="aspect-video w-full">
                    <iframe
                        class="w-full h-full"
                        src="https://www.youtube.com/embed/kTC33Ta6W2A?si=N4GIh-4iHU6i9F9i"
                        title="YouTube video player"
                        frameborder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerpolicy="strict-origin-when-cross-origin"
                        allowfullscreen
                    ></iframe>
                </div>
            </section>

            <!-- Links Section -->
            <section>
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Resources</h2>
                <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <a href="/debate" class="group block text-center p-5 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-300">
                        <svg class="w-8 h-8 mx-auto mb-2 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span class="font-semibold text-lg">Try Conch Demo</span>
                    </a>
                    <a href="https://conch-debate-explanation.datavizu.workers.dev/" target="_blank" rel="noopener" class="group block text-center p-5 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-300">
                        <svg aria-hidden="true" class="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M12 6.5C9 4.5 5.5 4.5 2.5 5.5v13c3-1 6.5-1 9.5 1 3-2 6.5-2 9.5-1v-13c-3-1-6.5-1-9.5 1zm0 0v13" />
                        </svg>
                        <span class="font-semibold text-lg">Debate 101</span>
                    </a>
                    <a href="https://doi.org/10.1109/tvcg.2025.3634629" target="_blank" class="group block text-center p-5 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-300">
                        <svg class="w-8 h-8 mx-auto mb-2 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span class="font-semibold text-lg">Paper</span>
                    </a>
                    <a href="https://arxiv.org/abs/2507.14482" target="_blank" class="group block text-center p-5 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-300">
                        <svg class="w-8 h-8 mx-auto mb-2" id="logomark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 17.732 24.269"><g id="tiny"><path d="M573.549,280.916l2.266,2.738,6.674-7.84c.353-.47.52-.717.353-1.117a1.218,1.218,0,0,0-1.061-.748h0a.953.953,0,0,0-.712.262Z" transform="translate(-566.984 -271.548)" fill="#bdb9b4"/><path d="M579.525,282.225l-10.606-10.174a1.413,1.413,0,0,0-.834-.5,1.09,1.09,0,0,0-1.027.66c-.167.4-.047.681.319,1.206l8.44,10.242h0l-6.282,7.716a1.336,1.336,0,0,0-.323,1.3,1.114,1.114,0,0,0,1.04.69A.992.992,0,0,0,571,293l8.519-7.92A1.924,1.924,0,0,0,579.525,282.225Z" transform="translate(-566.984 -271.548)" fill="#b31b1b"/><path d="M584.32,293.912l-8.525-10.275,0,0L573.53,280.9l-1.389,1.254a2.063,2.063,0,0,0,0,2.965l10.812,10.419a.925.925,0,0,0,.742.282,1.039,1.039,0,0,0,.953-.667A1.261,1.261,0,0,0,584.32,293.912Z" transform="translate(-566.984 -271.548)" fill="#bdb9b4"/></g></svg>
                        <span class="font-semibold text-lg">arXiv</span>
                    </a>
                </div>
            </section>

            <!-- Teaser Image Section -->
            <section><figure class="contents">
                <div class="bg-gray-100 p-4 rounded-lg">
                    <a href="/debate">
                        <img
                            src="/figures/teaser_1-3840.webp"
                            srcset="/figures/teaser_1-1200.webp 1x, /figures/teaser_1-3840.webp 2x"
                            decoding="async"
                            loading="lazy"
                            alt="The user interface of Conch"
                            width={1200}
                            height={600}
                            class="rounded-md"
                        />
                    </a>
                </div>
                <figcaption class="mt-4 text-sm text-gray-600 italic text-justify">
                    The user interface of <strong class="font-semibold italic">Conch</strong>. (A) Overview consists of two parts: the Process
                    View (A0) and the Session View (A1) showing the evolution and interactions of debate
                    among blocks based on clash points, disagreements, and viewpoints; the Strategy
                    View (A2) displaying the usage and co-occurrence of debate strategies. (B) The
                    Content View presents the specific textual content (B1), allowing users to closely
                    examine arguments and strategies. In this figure, <strong class="font-semibold italic">Conch</strong> visually represents the
                    evolution and interactions of debates among blocks, helping users intuitively
                    understand how disagreements and strategies develop and interact over time.
                </figcaption>
            </figure></section>


            <!-- Abstract Section -->
            <section>
                <h2 class="text-2xl font-bold text-gray-900 mb-4">Abstract</h2>
                <div class="prose prose-lg max-w-none text-gray-700 leading-relaxed">
                    <p class="text-justify">
                        In-depth analysis of competitive debates is essential for participants to develop argumentative skills and refine strategies, and further improve their debating performance.
                        However, manual analysis of unstructured and unlabeled textual records of debating is time-consuming and ineffective, as it is challenging to reconstruct contextual semantics and track logical connections from raw data.
                        To address this, we propose <strong class="font-semibold italic">Conch</strong>, an interactive visualization system that systematically analyzes both what is debated and how it is debated.
                        In particular, we propose a novel parallel spiral visualization that compactly traces the multidimensional evolution of clash points and participant interactions throughout debate process.
                        In addition, we leverage large language models with well-designed prompts to automatically identify critical debate elements such as clash points, disagreements, viewpoints, and strategies, enabling participants to understand the debate context comprehensively.
                        Finally, through two case studies on real-world debates and a carefully-designed user study, we demonstrate <strong class="font-semibold italic">Conch</strong>'s effectiveness and usability for competitive debate analysis.
                    </p>
                </div>
                <p class="mt-4 text-sm text-gray-600">
                    <strong class="font-medium">Keywords:</strong> Competitive debate, debate analysis, clash point, visual analytics
                </p>
            </section>

            <!-- Introduction Section -->
            <section>
                <h2 class="text-2xl font-bold text-gray-900 mb-4">Introduction</h2>
                <div class="prose prose-lg max-w-none text-gray-700 leading-relaxed space-y-4">
                    <p class="text-justify">
                        The competitive debate is a structured and competitive form of communication that challenges participants' comprehensive abilities, including logical thinking, expression skills, rapid analysis, argument construction, and rebuttal techniques. By analyzing previous debates, they can learn effective strategies, identify common mistakes, and understand how successful arguments are built. However, this process currently relies on manually reviewing long transcripts or videos, which is time-consuming and makes it hard to track how arguments develop or connect across different parts of a debate. For example, a team might establish a strong argument early but fail to defend it later, and this common tactic detail often goes unnoticed during conventional manual analysis. Therefore, automated methods are essential to help debaters and coaches uncover hidden patterns and interaction dynamics in historical debates effectively and efficiently to improve performance.
                    </p>
                    <p class="text-justify">
                        Previous work on debate analysis (e.g., online, formal, political debates) has contributed to identifying argument components, labeling claims, and applying predictive models to assess persuasiveness. These approaches offer valuable insights into what is being said in a debate, especially at the sentence level. However, they remain insufficient to address two key challenges faced by debaters and coaches when analyzing <strong>competitive debates</strong>. On one hand, most existing methods focus on extracting claims, arguments, or keywords from individual sentences. While this is useful for basic content analysis, it overlooks key elements that are essential to competitive debating, such as <strong>clash points</strong>, disagreements, viewpoints, and strategies. These elements usually connect multiple speaking turns and require examining the full debate context to properly identify and interpret them.
                    </p>
                    <p class="text-justify">
                        On the other hand, current approaches pay little attention to how debates unfold over time. <strong>Competitive debates</strong> involve multiple sessions, speaker roles, and strategy interactions across different stages. Debaters often respond to earlier disagreements, adapt their strategies, and establish dominance at critical <strong>clash points</strong> over the debate's progression. However, most existing methods for debate analysis typically process debates as disconnected claims or arguments, overlooking how opposing views develop over time and interact across different debate stages to form meaningful argument structures. As a result, existing approaches struggle to adequately address two fundamental aspects of <strong>competitive debates</strong> for experts: what to debate and how to debate.
                    </p>
                    <p class="text-justify">
                        To address these challenges, we first introduce <strong>clash points</strong> and refutation strategies as essential elements for analyzing <strong>competitive debates</strong>.<strong>Clash points</strong>, representing the core disagreements between two sides, provide a focused understanding of critical conflict areas.
                        Meanwhile, refutation strategies, such as evidence-based or reasoning-based refutation, illustrate how debaters systematically dismantle opposing arguments.
                        By combining these two elements, we can track the progression of debates more effectively, highlighting both the key points of contention and the strategy approaches used by debaters and coaches.
                        This approach allows for a more detailed and dynamic analysis of debate interactions, capturing both the structure and tactics central to <strong>competitive debates</strong>.
                    </p>
                    <p class="text-justify">
                        We propose <strong class="font-semibold italic">Conch</strong>, an interactive visualization system that enhances the analysis of debate competitions by summarizing debate dynamics and visualizing key logical interactions.
                        The system consists of two primary views: an overview and a detail view. The overview is divided into two parts:
                        (1) A process view, which illustrates the evolution of <strong>clash points</strong>, their progression, and the interactions between debaters over time;
                        (2) A strategy view, which depicts the distribution and co-occurrence of various refutation strategies used throughout the debate.
                        These visualizations provide users with a comprehensive and in-depth understanding of both the argumentative structure and strategy choices.
                        Additionally, the detail view complements the overview by displaying the specific textual content of the debate, allowing users to closely examine the arguments and strategies presented.
                        The spiral-shaped design of <strong class="font-semibold italic">Conch</strong>, inspired by the natural growth patterns of conch shells, uses circular timelines to show how <strong>competitive debates</strong> develop and interact over time.
                        The effectiveness of <strong class="font-semibold italic">Conch</strong> was demonstrated through two case studies and a carefully-designed user interview.
                        In summary, our main contributions are:
                    </p>
                    <ol class="list-decimal list-inside space-y-2">
                        <li>An interactive system, <strong class="font-semibold italic">Conch</strong>, for the first time, is proposed to facilitate the analysis of <strong>clash points</strong> and strategy interactions hierarchically in <strong>competitive debates</strong> for debaters and coaches.</li>
                        <li>A compact parallel spiral visualization is designed to represent the temporal and structural evolution of <strong>competitive debates</strong> centered on <strong>clash points</strong>. Inspired by <strong>Archimedean spirals</strong>, the layout is arranged to optimize space while enabling block-wise exploration of debate dynamics across sessions.</li>
                        <li>An augmented stacked bar chart design that enables detailed comparison of strategies both within and across different debate sessions, providing a comprehensive view of strategy patterns.</li>
                        <li>Two case studies and a user study are conducted on two distinct datasets with experts on <strong>competitive debates</strong> to show the usefulness and effectiveness of our system.</li>
                    </ol>
                </div>
            </section>

            <!-- User Study Results Section -->
            <section>
                <h2 class="text-2xl font-bold text-gray-900 mb-4">User Study Results</h2>
                <div class="prose prose-lg max-w-none text-gray-700 leading-relaxed space-y-4">
                    <p class="text-justify">
                        Upon completing the debate analysis task, the experimental group using <strong class="font-semibold italic">Conch</strong> showed shorter analyzing time than other two control groups and a better cognitive load profile for learning.
                    </p>

                    <p class="text-justify">
                        <strong>Completion time.</strong> Participants in the experimental group completed the tasks faster than those in the video control group and the text control group. Specifically, participants using <strong class="font-semibold italic">Conch</strong> in the experimental group (M = 51.1, SD = 20.2) spent 32.8% less time than participants watching debate video (M = 76.1, SD = 17.8) and 45.9% less than those reading debate text (M = 94.4, SD = 23.8), which demonstrated statistically significant differences (p &lt; 0.01) suggested by the Mann-Whitney U test. Since debate analysis requires a global consideration of the entire content, single task is difficult to be completed and timed independently.
                    </p>

                    <section><figure class="contents">
                        <div class="bg-gray-100 p-4 rounded-lg">
                            <img
                                src="/figures/task_completion_time-3840.webp"
                                srcset="/figures/task_completion_time-1200.webp 1x, /figures/task_completion_time-3840.webp 2x"
                                decoding="async"
                                loading="lazy"
                                alt="Total task completion time for the experimental group and two control groups."
                                width={1200}
                                height={0}
                                class="rounded-md"
                            />
                        </div>
                        <figcaption class="mt-4 text-sm text-gray-600 italic text-justify">
                Total task completion time for the experimental group and two control groups.
                        </figcaption>
                    </figure></section>

                    <p class="text-justify">
                        <strong>Cognitive Load.</strong> Cognitive load consists of intrinsic load (IL), extraneous load (EL), and germane load (GL). IL relates to task complexity and participants&apos; prior knowledge, EL arises from unhelpful instructional features, and GL results from beneficial instructional features. Thus, lower EL and higher GL indicate whether a system provides better support for users in performing tasks effectively.
                    </p>

                    <p class="text-justify">
                        We found that IL scores were similar across all three groups (experimental: 3.67 ± 2.17, control-video: 3.26 ± 1.73, control-text: 3.96 ± 2.02), indicating comparable task difficulty and participant knowledge. Using the Mann-Whitney U test, the experimental group had significantly lower EL than the text control group (1.15 ± 1.12 vs. 3.15 ± 2.33, U = 17.5, p = 0.046). Compared to the video control group, the experimental group&apos;s EL was lower on average, but the difference was not statistically significant (1.15 ± 1.12 vs. 1.59 ± 2.34, U = 44.5, p = 0.755). Additionally, the experimental group&apos;s GL was significantly higher compared to both the video-based group (7.03 ± 1.85 vs. 4.22 ± 2.58, U = 66.5, p = 0.024) and the text-based group (7.03 ± 1.85 vs. 3.94 ± 2.58, U = 64.0, p = 0.042).
                    </p>

                    <section><figure class="contents">
                        <div class="bg-gray-100 p-4 rounded-lg">
                            <img
                                src="/figures/cognitive_load-3840.webp"
                                srcset="/figures/cognitive_load-1200.webp 1x, /figures/cognitive_load-3840.webp 2x"
                                decoding="async"
                                loading="lazy"
                                alt="Cognitive load and performance comparison among the experimental and control groups."
                                width={1200}
                                height={0}
                                class="rounded-md"
                            />
                        </div>
                        <figcaption class="mt-4 text-sm text-gray-600 italic text-justify">
                Cognitive load and performance comparison among the experimental and control groups. (a) Comparison of intrinsic, extraneous, and germane cognitive load among the experimental and control groups. (b) Scores for each question across the experimental and control groups.
                        </figcaption>
                    </figure></section>

                    <p class="text-justify">
                        <strong>Questionnaire.</strong> Participants in the experimental group gave high ratings to <strong class="font-semibold italic">Conch</strong>, with most of the closed-ended questions receiving positive feedback. Specifically, participants expressed satisfaction with the effectiveness and usability of the system, as they rated questions in these dimensions around 6 out of 7. They also provided generally positive ratings for visual design and user interaction, although scores in these two dimensions were slightly less consistent. However, scores for "easy to understand" and "interaction is easy for users with any level of debate experience" were relatively lower. For the understanding aspect, participants indicated that the visual design was somewhat challenging to understand due to the introduction of multiple visual components and novel visualization methods. Regarding user experience levels, participants indicated that the system offered different benefits based on user experience. For beginners, <strong class="font-semibold italic">Conch</strong> served as a guide to understand the core elements of a debate, such as clash points and strategies; for experts, it functioned as a tool to make their analysis more efficient.
                    </p>

                    <p class="text-justify">
                        In the open-ended feedback, participants suggested that <strong class="font-semibold italic">Conch</strong> was broadly beneficial. For example, experts noted that the Process View was effective for tracking the evolution of arguments, showing which points were introduced, dropped, or modified over time, and clearly highlighted the main conflicts. The Strategy View was also widely praised for summarizing common tactics and identifying strategic strengths or weaknesses. Finally, experts found the Content View useful for filtering information to focus on the most meaningful content. Overall, most users reported that <strong class="font-semibold italic">Conch</strong> effectively helped them quickly learn main arguments, different strategies, and the clear evolution of debates.
                    </p>

                    <section><figure class="contents">
                        <div class="bg-gray-100 p-4 rounded-lg">
                            <img
                                src="/figures/interview_questionnaire_results-3840.webp"
                                srcset="/figures/interview_questionnaire_results-1200.webp 1x, /figures/interview_questionnaire_results-3840.webp 2x"
                                decoding="async"
                                loading="lazy"
                                alt="User interview questionnaire results, including the effectiveness, visual design, interaction, and usability, rated on a 7-point Likert scale."
                                width={1200}
                                height={0}
                                class="rounded-md"
                            />
                        </div>
                        <figcaption class="mt-4 text-sm text-gray-600 italic text-justify">
                User interview questionnaire results, including the effectiveness, visual design, interaction, and usability, rated on a 7-point Likert scale.
                        </figcaption>
                    </figure></section>
                </div>
            </section>

            <!-- Acknowledgments Section -->
            <section>
                <h2 class="text-2xl font-bold text-gray-900 mb-4">Acknowledgments</h2>
                <div class="prose prose-lg max-w-none text-gray-700 leading-relaxed">
                    <p class="text-justify">
                        This work was supported in part by the Taihu Lake Innovation Fund for Future Technology,
                        Huazhong University of Science and Technology (HUST),
                        under Grant 2023-B-8;
                        in part by the Fundamental Research Funds for the Central Universities, HUST,
                        under Grant 82400049.
                        The computation is completed in the HPC platform of Huazhong University of Science and Technology.
                        Ran Wang is the corresponding author (rex_wang@hust.edu.cn).
                    </p>
                </div>
            </section>

            <!-- Citation Section -->
            <section>
                <h2 class="text-2xl font-bold text-gray-900 mb-4">Citation</h2>
                <div class="bg-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
                    <pre><code>{citation}</code></pre>
                </div>
            </section>
        </div>

        <!-- Footer -->
        <footer class="mt-12 text-center text-gray-500 text-sm">
            <p>© 2024 Conch Research Team. All rights reserved.</p>
        </footer>
    </div>
</div>
