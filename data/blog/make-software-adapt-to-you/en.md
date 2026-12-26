A few days ago, I asked a coding agent to move a toolbar 20 pixels below my cursor.

In T3 Code, when you select some text, a little toolbar pops up with two options, *Cite* and *Ask in side chat*. The developers deliberately positioned the first button exactly where you release your mouse, presumably so you can cite the selection with another click without moving your cursor.

I found this annoying. Sometimes I just want to select some text.

So I changed it. [The pull request](https://github.com/whexy/t3code/pull/192) passed all 23 CI checks, was merged into my development branch, and went out with a new desktop release.

You might reasonably ask, *did you seriously fork an entire software project to move a toolbar 20 pixels?*

Well, I already had a fork.

As a software engineer, I've always had the ability to modify most of the software I use. The problem was that spending an entire month modifying an application to save myself thirty seconds every day was difficult to justify. Even when the modification itself was trivial, I had to familiarize myself with the codebase, set up the development environment, figure out how to build and distribute my version, and commit to maintaining it for as long as I wanted to use it.

Coding agents have made me reconsider a lot of these decisions. I have been spending a considerable amount of tokens on things that I would never have spent my own time programming.

Over the past few months, I've been using agents quite extensively to improve my daily life. Depending on how satisfied I am with the existing software, I generally take one of three approaches. I'll build my own application if I can't find a good one, maintain a personal fork if I like an existing project but want additional features, or spend some time configuring otherwise perfectly good software to work better together.

## Building my own software

I recently moved from Chicago to the San Francisco Bay Area. Naturally, one of the first things I needed to do was find an apartment.

So I built an apartment hunting website.

It was a small application with a Python backend and a SQLite database containing the apartments I was interested in. I could browse available units, see their locations on a map, hide apartments I had ruled out, maintain a shortlist, and leave notes for myself.

At one point, the database contained 324 units. I had shortlisted three of them.

I hosted the website on my tailnet so I could access it from my other devices. Once I had found an apartment, I asked my agent to take the website down, clean up the repository, and archive the code and data on GitHub.

The entire application had served its purpose.

I think this is a particularly interesting category of software. Most of us are accustomed to developing software with the expectation that somebody will continue using it for a reasonably long period of time. If I told you I was going to develop and deploy a web application specifically to help myself find an apartment, only to shut it down a few weeks later, you would probably suggest that I use a spreadsheet.

And a spreadsheet would have been a perfectly reasonable solution. I just happen to prefer having an interactive map and an application designed around how I want to browse apartments.

Some of my other projects have considerably longer lifespans. I wanted to generate AI videos and thought ComfyUI sucked, so I built SimpleStudio, a private video generation platform with its own inference runtime, web interface, and iOS application. I've been continuously developing it for months.

What I particularly enjoy about developing software for myself is how many assumptions I'm allowed to make. I know exactly what hardware my users have, which operating systems they run, how their networks are configured, and what features they care about.

I also know when I can stop maintaining the software. Sometimes that's as soon as I sign a lease.

## Maintaining personal forks

I use [T3 Code](https://github.com/whexy/t3code) extensively. It's an excellent application, and the upstream developers are shipping features much faster than I could reasonably keep up with if I were building something similar myself.

My development setup is somewhat unusual, though. I have coding agents running on multiple machines, and a single task frequently involves several repositories across different machines.

For example, adding a new service to my home infrastructure might involve implementing the service in one repository, modifying my Kubernetes deployment in another, and updating the Nix configuration of a machine that needs to interact with it.

I added a feature to T3 Code called *super threads*. A coordinator thread can launch other T3 Code threads across projects and machines, communicate with them, and keep track of their progress. Each member thread is a regular coding session that I can independently inspect and interact with.

I've also added an MCP bridge that exposes T3 Code's functionality to external agents. This is how I had an agent search through my previous coding sessions to collect the examples and measurements for this article.

There are quite a few other modifications, including integration with my own Whisper-compatible speech recognition service, centrally managed configuration across machines, persistent thread notes, and various UI changes.

Maintaining all these modifications presents an interesting engineering problem.

### Agent-hook

I currently have over 200 commits on top of upstream T3 Code. Rebasing them every time upstream publishes a release would be a fairly unpleasant way to spend my evenings.

I use a mechanism I call *agent-hook* to automate the process.

I already have n8n running in my Kubernetes cluster for various automation tasks. It periodically checks for new stable releases of T3 Code and dispatches a GitHub Actions workflow in my fork when it finds one.

The workflow attempts to rebase my development branch onto the new upstream release. It can resolve some particularly boring conflicts, such as those involving generated files, automatically. When it encounters something it cannot handle, the failed pipeline triggers a webhook that starts a coding agent in the corresponding project.

The agent has access to the failed workflow, the repository, and instructions describing how I maintain the fork. It can investigate the failure, repair the branch, run the relevant checks, and dispatch the workflow again.

To give you an idea of how much work this saves me, here's what happened when upstream released v0.1.18 on December 26.

At the time, my fork contained 203 commits. Upstream had removed the root import of `@t3tools/contracts`, requiring consumers to import from individual module paths. It had also changed the convention for importing Effect modules.

The rebase encountered its first conflict in the MCP bridge. By the time the agent finished, it had resolved conflicts in approximately 45 commits, rewritten contract imports in 103 files, and adjusted Effect imports in another 24.

Some conflicts required understanding what upstream was trying to accomplish. For example, upstream had removed one of the menu modes from a file picker where I had added support for opening files in Rex, my editor. The agent moved the functionality into the remaining picker and updated the corresponding browser test.

I particularly liked how the agent handled the Git history. It identified the fork commits responsible for the affected code, created 41 fixup commits, and folded them back into the original commits with `git rebase --autosquash`. It verified that the resulting tree was identical to the tree before the autosquash.

The resulting patch stack still contained 203 commits.

After running the relevant tests, type checks, builds, and Nix checks, it pushed the repaired branch with a lease and restarted the synchronization workflow.

There are a couple of things I would recommend if you're interested in maintaining a fork this way.

Keep your modifications in reasonably self-contained commits. Upstream will occasionally implement something you've already built, and you'll want to be able to drop the corresponding commits. This happened recently with some of my voice input modifications. When upstream introduced thread groups, I also decided to migrate my super threads onto their implementation.

I prefer following stable releases. Upstream publishes nightly builds quite frequently, and there's little benefit for me in repeatedly adapting my patches to an implementation that's still changing.

I would also invest in tests specifically for the functionality added by the fork. Git is perfectly capable of producing a clean rebase that silently breaks your application. Upstream's test suite obviously won't cover features that only exist in your version.

The agent-hook pattern is useful beyond maintaining forks. I use it for other CI failures as well. Anywhere you already have an automated workflow that occasionally requires a developer to read a log and figure out what went wrong is a reasonable place to try it.

## Optimizing how software works together

Recently, I wanted to give coding agents access to my everyday Firefox browser.

I already have my accounts signed in, my preferences configured, and my tabs open. If I ask an agent to check the delivery status of an Amazon order, I'd prefer it to use that environment.

I put together a small macOS application that lets me toggle agent access to Firefox, packaged Mozilla's Firefox automation tool with a few modifications, and wrote a dedicated skill called `my-firefox`. I keep this separate from the browser agents use for testing websites they develop.

My first experiment was checking an Amazon delivery. It took eight tool calls and worked quite well.

I then asked an agent to try three more errands involving Google Flights, United Airlines, and GitHub. The session took about six minutes and involved 131 tool calls, including 52 accessibility snapshots and 20 screenshots.

I was particularly interested in understanding why the agent needed so many interactions with United's calendar.

### Using everyday tasks as a benchmark

One convenient property of coding agents is that they generally leave behind detailed execution trajectories. I can inspect the arguments supplied to each tool, the results returned by the tool, and the subsequent actions taken by the agent.

I asked an agent to analyze these trajectories, identify recurring mistakes, and improve the browser integration accordingly. I initially expected most of the improvements to end up as instructions in the skill.

It turned out that the Firefox automation tool had a fairly serious limitation. Its accessibility snapshots stopped traversing the tree at a depth of ten. On both Google Flights and United, the form fields were nested deeper than that.

The agent was trying to interact with form fields that were completely absent from its observation of the page.

We patched the tool to traverse the full tree and added support for waiting for specific content to appear. We also wrote down several mistakes from the first run in the skill, including how to deal with stale element references and where to look for calendar controls.

Once the new configuration was deployed to my Mac mini, I asked the agent to repeat the same three errands.

| Metric | First trial | Second trial |
|---|---:|---:|
| Elapsed time | ~6 min | ~2 min |
| Tool calls | 131 | 59 |
| Page snapshots | 52 | 15 |
| Screenshots | 20 | 2 |

I wouldn't draw any quantitative conclusions from two runs. United had remembered the previous search, for example, which saved the second agent the trouble of filling out the entire form.

The second trajectory did reveal several additional problems worth fixing.

One was a disagreement between `wait_for` and `take_snapshot` about what constituted a visible element. While a suggestion list was fading in, `wait_for` could report success while `take_snapshot` would still exclude the element because its opacity was zero.

This was particularly confusing from the agent's perspective. It had just successfully waited for an element to appear, yet the element was missing from the very next observation.

We reproduced the problem using a small page with a fade-in animation and patched the tool.

Another issue was the size of accessibility snapshots. A calendar could easily take up over a thousand lines of output. We added text filtering so that an agent looking for a particular button could retrieve just the relevant portion of the page.

Some of the fixes were considerably easier to express in natural language. For example, the skill now contains advice specific to United Airlines. Typing a complete date into the input field can cause the website to clear it, so the agent should use the calendar widget. Waiting for the word *Nonstop* to appear is also a poor way to determine whether flight results have loaded, since that word already appears in the filters.

For the third trial, I changed the route and dates so that United couldn't reuse the previous search. This time I only tested the two flight websites. Both returned full results in about a minute, with 73 tool calls, zero screenshots, and one failed interaction that the agent recovered from.

At this point, I was sufficiently happy with the procedure that I asked the agent to come up with ten more tasks.

### Testing with different models

I regularly use both Claude Opus and GPT Astra, so I wanted to make sure that the improvements worked reasonably well for both.

The additional tasks included searching for products on Amazon, looking up public transit on Google Maps, finding accommodation on Airbnb and Booking.com, checking restaurant availability on OpenTable, and looking for available campsites on Recreation.gov. The agents were instructed to stop short of making actual reservations or purchases.

The two models exhibited some interesting differences in the first round of experiments. Claude tended to inspect small portions of the page and make assumptions about what the website would say next. An incorrect assumption could cost it twenty seconds waiting for text that would never appear.

Astra preferred to read the entire page after almost every click. It nevertheless managed to overlook a CAPTCHA that appeared in four consecutive snapshots.

Both models had trouble with websites that redrew their interfaces shortly after rendering them. An agent would successfully type into an input field, only for the website to replace the component and discard the text. After introducing a short settling period, clicks on a redrawn button in a local reproduction went from succeeding zero out of five times to five out of five.

Airbnb exposed another problem. Its filter dialog appeared near the end of the accessibility snapshot, where it was particularly likely to be truncated. Asking for the dialog directly could return a hidden copy of it. We changed the snapshot implementation to prioritize open dialogs and ignore hidden copies during lookup.

I think this is a fairly useful way to spend an agent's time. Give it a collection of tasks that are representative of what you actually want it to do, let it run them, and have it inspect the resulting trajectories. Sometimes you need to patch a tool. Sometimes a sentence in a skill is sufficient. Occasionally the website simply doesn't cooperate.

All of these changes live in my dotfiles repository. The Firefox patches are applied when Nix builds the package, the skill is installed alongside the tool, and my machines pick up the new configuration automatically.

The next time I switch models, I get to keep all of it.

## Is this worth the effort?

I have probably spent more time developing my browser automation setup than I would have spent looking up flights manually for the foreseeable future.

I also run a Kubernetes cluster at home, so you can probably guess how concerned I am about this particular calculation.

There is, however, a practical reason why I'm increasingly comfortable taking on projects of this size. The amount of my own attention required to maintain them has decreased considerably.

Consider the T3 Code upgrade. If I had to resolve conflicts in 45 commits myself, I would have to find a sufficiently large block of uninterrupted time, reconstruct my understanding of the affected changes, and work through the conflicts. I'd probably put it off for a few weeks, during which time upstream would continue to diverge.

With the current setup, much of this work can happen without me being present. I still need to make decisions about which features to keep, review changes when necessary, and occasionally intervene when the automation gets stuck. I'm quite happy to spend my time doing those things.

I think there's a large category of software that has historically been too specific to justify developing commercially and too expensive for an individual to develop and maintain as a hobby. A considerable portion of what I use every day now falls into that category.

I'm particularly interested in seeing how far I can take this. I have a growing collection of personal applications, forks, patches, and agent skills, all of which introduce their own maintenance obligations. Whether I can continue to grow that collection without proportionally increasing the amount of time I spend maintaining it is probably the most interesting experiment I'm running right now.
