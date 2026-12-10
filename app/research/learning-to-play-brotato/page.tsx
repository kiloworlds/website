import type { Metadata } from 'next';
import { BrotatoCoverCanvas } from '@/components/BrotatoCoverCanvas';
import { BrotatoReplayPlayer } from '@/components/BrotatoReplayPlayer';
import {
  AttemptsDumbbellChart,
  BuildCompareChart,
  BuysGridChart,
  DeathsByWaveChart,
  LanesCanvas,
  ProgressChart,
  TrapBarsChart,
} from '@/components/Paper02Charts';
import { PaperShell } from '@/components/PaperShell';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Learning to play Brotato on its hardest difficulty',
  description:
    "We trained an agent for each of five Brotato characters on Danger 5, the game's hardest difficulty. In an open-source simulation of the game, they win 3,260 of 3,500 runs that no part of training or selection saw.",
  alternates: {
    canonical: `${SITE.origin}/research/learning-to-play-brotato/`,
  },
  openGraph: {
    title: `Learning to play Brotato on its hardest difficulty · ${SITE.lab}`,
    description:
      "We trained an agent for each of five Brotato characters on Danger 5, the game's hardest difficulty. In an open-source simulation of the game, they win 3,260 of 3,500 runs that no part of training or selection saw.",
    url: `${SITE.origin}/research/learning-to-play-brotato/`,
    images: [{ url: '/assets/img/og.jpg', width: 1200, height: 630 }],
  },
};

export default function Paper02Page() {
  return (
    <PaperShell
      kickerBold="Report 02"
      kickerRest={`December 2026 · ${SITE.lab}`}
      title={
        <>
          Learning to play <em>Brotato</em> on its hardest difficulty
        </>
      }
      dek="We trained an agent for each of five Brotato characters on Danger 5, the game's hardest difficulty. In an open-source simulation of the game, they win 3,260 of 3,500 runs that no part of training or selection saw. Their losses wait for the elite waves, the Ranger trails the other four by more than 10 points, and no run has been replayed in the real game yet."
      meta={[
        { dt: 'Game', dd: 'Brotato, Danger 5, 20 waves' },
        { dt: 'Agents', dd: 'One per character, five in all' },
        { dt: 'Evaluation', dd: '3,500 unseen runs, in simulation only' },
        { dt: 'Result', dd: '3,260 runs won, 93%' },
      ]}
      coverClassName="cover run"
      cover={<BrotatoCoverCanvas />}
      coverCaption={
        <>
          <b>Cover</b>One run by the Knight agent: every position it stood on in 20 waves, one point
          per decision. The wave 20 boss fight is in red. The run is won.
        </>
      }
      toc={[
        { id: 'p-abstract', label: 'Summary' },
        { id: 'p-game', label: '1 The game' },
        { id: 'p-start', label: '2 Starting point' },
        { id: 'p-fixes', label: '3 Six problems' },
        { id: 'p-results', label: '4 Win rates' },
        { id: 'p-findings', label: '5 Where runs are lost' },
        { id: 'p-replays', label: '6 Replays' },
        { id: 'p-next', label: '7 Next tests' },
        { id: 'p-limits', label: '8 Limits' },
      ]}
    >
      <div className="abstract" id="p-abstract">
        <p className="label">Summary</p>
        <p>
          We trained one agent for each of five characters in Brotato, on Danger 5, its hardest
          difficulty. On 3,500 runs that no part of training or selection saw, they win 98.0% as the
          Knight, 97.0% as the Bull, 94.6% as the Demon, 93.1% as the Well-Rounded and 83.0% as the
          Ranger: 3,260 of 3,500 runs in all, 93.1% (92.3 to 93.9). Our first controllers, built the
          way we built the agents in report 01, won 6.5% of the same kind of runs. Fig. 3 shows each
          step in between, and section 3 the six problems we fixed on the way. The runs show that
          only 5 of the 240 lost runs end before the first elite wave, and that the Ranger loses
          about as many runs as the other four characters together, with the least max HP, armor and
          dodge of the five in its winning builds. The Ranger and the Well-Rounded are our own
          versions, built from public descriptions, so the Ranger finding is about our Ranger. All
          of this is measured in an open-source simulation of the game that we did not build and
          have not checked against the real game.
        </p>
      </div>

      <h2 id="p-game">
        <small>1</small>The game: 20 waves, five characters, three elite waves and two bosses
      </h2>
      <p>
        Brotato is a survivors-style arena roguelite by Blobfish, released in 2023. The player
        steers a potato that carries up to six weapons, and the weapons attack on their own. A run
        is 20 waves. Wave 1 lasts 20 seconds, wave 11 lasts 60 and wave 20 lasts 90. Wave 20 can
        also end early: 0.1 seconds after the player kills a boss, if at most one boss or elite is
        left alive. On Danger 5, wave 20 has two bosses, so killing either one wins the run. The
        simulation&apos;s code cites the game&apos;s own script for this rule.
      </p>
      <p>
        Between waves the player shops. Each visit shows four offers, which the player can buy, lock
        or reroll, and the player can recycle or combine weapons. Each level-up offers a choice of
        stat upgrades. The simulation we used has 247 items and 253 weapons, counting each tier of a
        weapon once.
      </p>
      <p>
        Danger 5 adds three elite events to every run: one in wave 11 or 12, one in wave 14 or 15
        and one in wave 17 or 18. Each of the first two is a horde of extra enemies 40% of the time
        and an elite otherwise. Wave 20 has two bosses instead of one.
      </p>
      <p>Each character changes the rules of a run.</p>
      <div className="chars">
        <div className="wiz">
          <b>Knight</b>
          <span>
            Starts with a sword. Cannot use ranged weapons, and armor also raises melee damage.
          </span>
        </div>
        <div className="wiz">
          <b>Bull</b>
          <span>
            Has no weapons. Deals damage by exploding when hit, and starts with extra max HP,
            regeneration and armor.
          </span>
        </div>
        <div className="wiz">
          <b>Demon</b>
          <span>
            Pays for items with max HP instead of materials, and turns half of its materials into
            max HP.
          </span>
        </div>
        <div className="wiz">
          <b>Well-Rounded</b>
          <span>Starts with a pistol and small bonuses to max HP, speed and harvesting.</span>
        </div>
        <div className="wiz">
          <b>Ranger</b>
          <span>
            Starts with a submachine gun and a pistol. Cannot use melee weapons, gains extra range
            and ranged damage, and gains 25% less max HP.
          </span>
        </div>
      </div>

      <h3>Brotato is not our game, and the simulation is not ours either</h3>
      <p>
        Report 01 used our own game. This one uses a published game, so a reader who plays Brotato
        can hold our findings against their own runs. We have no relationship with Blobfish.
      </p>
      <p>
        The agents play an open-source reimplementation of Brotato&apos;s rules, written by Ilyaas
        Yusuf Kapadia and released under the MIT license (
        <a href="https://github.com/IlyaasK/brotato-rl/tree/dfd9198a4b26d0f7b10464d0d2deae92d4571409">
          brotato-rl
        </a>
        , at commit dfd9198). We used its game rules only. We loaded none of its training code,
        agents or saved checkpoints, and no files from the game itself. It ships the Bull, the
        Knight and the Demon. We added the Well-Rounded and the Ranger from the characters&apos;
        public descriptions, and we have not checked our versions against the game.
      </p>
      <p>
        Its author describes it as a frame-by-frame reimplementation of the game&apos;s scripts,
        physics and random draws, checked by unit and trace-replay tests. The project&apos;s own
        results show a gap all the same: its agent won 84.4% of 64 simulated Danger 5 runs and 4 of
        8 runs in the real game. In report 01 we built the simulation ourselves and checked it against
        the real game fight by fight. Here we did neither. Every result below is a result about the
        simulation, and section 8 lists what that leaves open.
      </p>
      <p>
        The simulation is fast. Playing all 3,500 test runs with the final agents took 6.2 minutes
        on one desktop computer.
      </p>

      <h2 id="p-start">
        <small>2</small>Readable controllers won 6.5% of runs, so we switched to neural-network
        agents
      </h2>
      <p>
        In report 01, small readable agents, where every parameter has a name, beat neural-network
        agents trained with PPO (Proximal Policy Optimization), a standard reinforcement learning
        method. We started Brotato the same way, with a set of named weights per character, tuned on
        paired runs and kept only when they won more of a fresh set. After 61 rounds the Knight won
        70 of 192 fresh runs, or 36.5%. The other four characters won 5 of 1,088 runs between them.
      </p>
      <p>
        Replayed on the 2,500 test runs of section 4, those controllers win 163, or 6.5%. The Knight
        wins 156 of them. The Bull wins none, and 391 of its 500 runs end at wave 11, the first wave
        where Danger 5 can send an elite or a horde. Its tuned weights keep it within 40 pixels of
        the nearest enemy, because the Bull damages enemies by getting hit, and its weights for
        escaping are set to zero. The controller has no setting that lets it stay close in the early
        waves and back off when the elites arrive.
      </p>
      <p>
        We replaced the controllers with neural-network agents, one per character. Each agent has
        two networks, described below: one steers, and one shops, reading the offers and the current
        build as sets of items and weapons. Both are trained with PPO in the simulation, one part at
        a time while the other stays fixed. A last stage refines each character&apos;s shopping on
        whole runs: it plays a group of runs from the same start and moves the agent toward the
        choices of the runs that went better than the rest of their group. From the first benchmark
        to the final agents took 42 hours on one desktop computer (Fig. 3).
      </p>
      <p>
        On the same 2,500 runs the final agents win 2,322. In Unsupervised Magic the readable agents
        won the same comparison. The two studies differ in the game and in how much work went into
        the neural-network agents, and we have not tested which difference reverses the result.
        Section 7 describes a test.
      </p>

      <h3>Steering and shopping are learned separately and judged on whole runs</h3>
      <p>
        Each agent has two parts. One steers, choosing a direction 15 times a second from what is on
        screen: enemies and where they are heading, projectiles, pickups and the arena&apos;s edges.
        The other shops and picks level-ups. A retrained part is kept only if whole runs win more
        often.
      </p>
      <p>
        The split tells us which part loses a run. With learned shopping and the old steering, the
        Bull still won none of its 500 test runs, and 448 ended at wave 11. That made wave 11 a
        steering problem. Learned steering cut wave 11 losses to 117 and won 24 runs. The shopping
        part had been trained on runs that never got past wave 10, so it had never had to buy for
        the late game. Retrained alongside the new steering, the Bull won 429 of 500 (Fig. 3, points
        2 to 4).
      </p>

      <h2 id="p-fixes">
        <small>3</small>Six problems in our code and checks misled training or hid real gains
      </h2>
      <p>
        Each of the first five problems below made the agents learn something about our code instead
        of about the game. The sixth made our checks misjudge the agents. Any study that trains
        agents in a simulation of a game can hit each of them, which is why we report them. The last
        subsection covers a property of the simulation that we work around rather than fix.
      </p>

      <h3>A level-up reroll that looked free froze runs</h3>
      <p>
        The simulation reported the level-up reroll as affordable at any price. When the agent chose
        it without enough materials, nothing happened, and the agent chose it again until the run
        hit its time limit and counted as a wave 1 loss. During training the agent picks moves with
        some randomness and escaped the loop, so training looked healthy at about 40% wins. The
        test, where the agent always takes its first choice, fell to 15%. We now offer the agent
        only the moves the game will carry out, at their real price. In the final test, no run ends
        in wave 1.
      </p>

      <h3>Our scoring made rerolls look free, and the agent rerolled 69% of the time</h3>
      <p>
        Our scoring charged a small cost each time the agent moved on to the next wave and none for
        a reroll. One Knight training run learned to reroll instead of buying. Rerolls rose from 43%
        of its shop actions to 69%, purchases fell from 39% to 19%, and its win rate on our 100-run
        check fell from 60% to 17%. We stopped the run and changed the scoring so that no shop
        action is free by accident. On the 700 test runs, the final Knight agent rerolls in 38% of
        its shop actions.
      </p>

      <h3>The agents&apos; picture of danger disagreed with the hit rules</h3>
      <p>
        The steering part is shown where attacks will land. Our first version simplified the shapes.
        It treated a boss&apos;s slash, a beam about 265 pixels long, as a 24-pixel circle. It kept
        warning about ground pillars after they had stopped dealing damage, and it measured hits
        from a point 12 pixels away from where the game measures them.
      </p>
      <p>
        We rewrote those inputs to use the simulation&apos;s own hit shapes. The same agents, with
        no retraining, went from 402 to 416 wins on a 500-run check. We did not compute an interval
        for that check, so we claim no gain in wins from this change. We kept it because the inputs
        now match the rules.
      </p>

      <h3>Ball and Chain cut damage 8 to 15 times in two runs, and the agent could not see why</h3>
      <p>
        In the simulation, Ball and Chain gives 15% damage and 3 armor, takes 3% speed, and sets a
        floor of 0.75 seconds on every weapon&apos;s cooldown. The shopping part saw each offer as
        the sum of its stat lines, so Ball and Chain looked like a damage gain. It is a large loss
        for fast weapons.
      </p>
      <figure className="fig">
        <div className="fig-main">
          <h4>
            <b>Fig. 1</b>One purchase, the same six weapons
          </h4>
          <TrapBarsChart />
        </div>
        <figcaption>
          <span>
            Damage per second before and after buying Ball and Chain, in two Well-Rounded runs from
            a checking set
          </span>
        </figcaption>
      </figure>
      <p>
        At that stage, single purchases that cut damage by 30% to 85% caused 7 of 14 Demon losses
        and 9 of 22 Well-Rounded losses on a 128-run check. We changed how offers are shown: each
        one is now tried in a copy of the current run, and the agent sees what it does to damage and
        survivability. In the final test, the build&apos;s damage falls by 30% or more from one wave
        to the next in none of the 38 lost Demon runs and in 2 of the 48 lost Well-Rounded runs.
      </p>
      <p>
        The final agents still buy Ball and Chain, in 480 of the 3,500 test runs: 271 as the Knight,
        154 as the Bull, 30 as the Well-Rounded, 25 as the Demon and none as the Ranger. The Bull
        has no weapons for the cooldown floor to slow. Knight runs that bought it won 267 of 271,
        and Knight runs that did not won 419 of 429, so with the Knight&apos;s swords the purchase
        shows no cost in wins.
      </p>

      <h3>State left over from one run leaked into the next</h3>
      <p>
        To save time, our code reused the memory of a finished run for the next one without clearing
        all of it. The same run, played twice in a row, could then end differently, and every
        comparison that played two versions of an agent on the same run was unsound. We clear the
        state between runs now, and check that the same run played three times in a row ends the
        same way each time. With the final agents, 100 test runs played three times each ended
        identically all three times, in wins, waves, kills and length.
      </p>

      <h3>The checking set flattered the starting Ranger by 9 points</h3>
      <p>
        Our early checking used one set of 400 runs per character, both to pick the best agent from
        a training run and to compare it with later attempts. The Ranger agent picked that way
        scored 85.8% on those 400 runs and 76% to 77.5% on runs it had not been picked on. Every
        later attempt was compared with the inflated 85.8%, so 8 of 10 attempts looked like losses
        (Fig. 2) whether or not they had improved the agent.
      </p>
      <figure className="fig">
        <div className="fig-main">
          <h4>
            <b>Fig. 2</b>Eight of ten Ranger attempts looked worse
          </h4>
          <AttemptsDumbbellChart />
        </div>
        <figcaption>
          <span>
            Ten training runs on the Ranger&apos;s shopping, each judged on the same 400-run
            checking set. Grey is where each started, black or red where it ended. The starting
            agent&apos;s true rate on fresh runs was 76% to 77.5%.
          </span>
        </figcaption>
      </figure>
      <p>
        Each character now has three sets. 400 runs are used during development. 600 runs decide
        promotion: a new agent replaces the current one only if it wins more of the same 600 runs.
        700 runs, split into 200 and 500, were played once, at the end, for section 4.
      </p>

      <h3>One random stream drives both the shop and the fights, so we judge totals</h3>
      <p>
        In the simulation, the shop and the waves draw from a single random stream. One extra reroll
        shifts every later draw, so two agents on the same run see different shops and different
        waves after their first different choice. We measured this on 340 runs our agent had lost.
        Replayed eight times each with small variations in its choices, it won 79% of them, about
        its rate on any run.
      </p>
      <p>
        A run is only hard for the exact sequence of choices played on it. We therefore judge every
        change by totals over hundreds of runs, never by single runs. Report 01 reached the same
        rule from the other side, where single runs flipped between two builds of the game.
      </p>

      <h2 id="p-results">
        <small>4</small>The final agents win 93% of 3,500 unseen runs
      </h2>
      <p>
        On 700 unseen runs per character, the agents win 3,260 of 3,500. The Ranger is the only
        character below 90%, and its 95% interval does not overlap any other character&apos;s.
      </p>
      <figure className="fig wide">
        <div className="fig-main">
          <div className="tbl">
            <table className="stack">
              <thead>
                <tr>
                  <th>Character</th>
                  <th className="n">First test set</th>
                  <th className="n">Second test set</th>
                  <th className="n">Win rate</th>
                  <th className="n">95% interval</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Knight</td>
                  <td className="n">196 / 200</td>
                  <td className="n">490 / 500</td>
                  <td className="n">
                    <b>98.0%</b>
                  </td>
                  <td className="n">96.7% to 98.8%</td>
                </tr>
                <tr>
                  <td>Bull</td>
                  <td className="n">195 / 200</td>
                  <td className="n">484 / 500</td>
                  <td className="n">
                    <b>97.0%</b>
                  </td>
                  <td className="n">95.5% to 98.0%</td>
                </tr>
                <tr>
                  <td>Demon</td>
                  <td className="n">191 / 200</td>
                  <td className="n">471 / 500</td>
                  <td className="n">
                    <b>94.6%</b>
                  </td>
                  <td className="n">92.6% to 96.0%</td>
                </tr>
                <tr>
                  <td>Well-Rounded</td>
                  <td className="n">183 / 200</td>
                  <td className="n">469 / 500</td>
                  <td className="n">
                    <b>93.1%</b>
                  </td>
                  <td className="n">91.0% to 94.8%</td>
                </tr>
                <tr>
                  <td>Ranger</td>
                  <td className="n">173 / 200</td>
                  <td className="n">408 / 500</td>
                  <td className="n">
                    <b>83.0%</b>
                  </td>
                  <td className="n">80.0% to 85.6%</td>
                </tr>
                <tr>
                  <td>
                    <b>All five</b>
                  </td>
                  <td className="n">938 / 1,000</td>
                  <td className="n">2,322 / 2,500</td>
                  <td className="n">
                    <b>93.1%</b>
                  </td>
                  <td className="n">92.3% to 93.9%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <figcaption>
          <span>
            <b>Table 1</b>Runs won by the final agents on Danger 5. No part of training or selection
            saw either test set. The interval is for the combined 700 runs per character.
          </span>
        </figcaption>
      </figure>
      <p>
        The 600-run promotion sets give 93.4%, or 2,801 of 3,000, against 93.1% on the test sets.
        Promotion picked agents on those 600 runs, so a large gap here would mean the agents were
        fitted to them. The gap is 0.2 points.
      </p>
      <p>
        Fig. 3 replays every saved milestone on the same 2,500 test runs. Each point is the agent as
        it was saved at that hour, played on today&apos;s code.
      </p>
      <figure className="fig">
        <div className="fig-main">
          <h4>
            <b>Fig. 3</b>From 6.5% to 93% in 42 hours
          </h4>
          <ProgressChart />
        </div>
        <figcaption>
          <span>
            Each saved agent on the same 2,500 test runs, by hours after the first benchmark. Grey
            lines are the Knight, Bull, Demon and Well-Rounded. Each point includes every change
            since the one before: (1) readable controllers, (2) learned shopping with the old
            steering, (3) learned steering, (4) shopping retrained with the new steering, (5)
            steering retrained on corrected hit shapes, (6) offers tried in a copy of the run, (7)
            promotion on separate 600-run sets, (8) the final agents.
          </span>
          <div className="legend">
            <span>
              <i style={{ background: 'var(--ink)' }} />
              All five
            </span>
            <span>
              <i style={{ background: 'var(--red)' }} />
              Ranger
            </span>
            <span>
              <i style={{ background: 'var(--mute)', opacity: 0.6 }} />
              Other four
            </span>
          </div>
        </figcaption>
      </figure>

      <h2 id="p-findings">
        <small>5</small>Losses wait for the elite waves, and the Ranger loses most
      </h2>
      <p>
        The 3,500 test runs also work as a survey of the game on Danger 5: 3,260 won and 240 lost,
        each a complete run from wave 1.
      </p>
      <figure className="fig wide">
        <div className="fig-main">
          <LanesCanvas />
        </div>
        <figcaption>
          <span>
            <b>Fig. 4</b>Every test run, one band per character. A line stops where its run ended.
          </span>
          <span className="key">
            <i />
            Run lost
          </span>
        </figcaption>
      </figure>

      <h3>Five of 240 losses come before wave 11</h3>
      <p>
        Of the 240 lost runs, 5 end before wave 11. 156 end on the six waves where Danger 5 can
        place an elite or horde event, 39 at the bosses in wave 20, and the other 40 on waves 13, 16
        and 19. In report 01, two in three lost runs ended by wave 7. Here the agents clear the
        first ten waves of Danger 5 in 3,495 of 3,500 runs, and the difficulty sits in the scheduled
        events.
      </p>
      <p>
        Wave 19 stands out among the waves without an event. It ends 34 runs, as many as wave 18,
        and 18 of them are Well-Rounded runs. The Well-Rounded loses 30 of its 48 runs on waves 18
        and 19.
      </p>
      <figure className="fig">
        <div className="fig-main">
          <h4>
            <b>Fig. 5</b>Where runs end
          </h4>
          <DeathsByWaveChart />
        </div>
        <figcaption>
          <span>
            Lost runs by the wave they ended on, 3,500 runs. Shaded waves are where Danger 5 places
            its elite or horde events and its bosses.
          </span>
          <div className="legend">
            <span>
              <i style={{ background: 'var(--mute)', opacity: 0.6 }} />
              Knight, Bull, Demon and Well-Rounded
            </span>
            <span>
              <i style={{ background: 'var(--red)' }} />
              Ranger
            </span>
          </div>
        </figcaption>
      </figure>

      <h3>The Ranger enters wave 11 with 31 max HP, the least of the five</h3>
      <p>
        The Ranger loses 119 of its 700 runs, about as many as the other four characters together,
        which lose 121. 85 of its losses come on the elite and horde waves and 23 at the bosses.
        Wave 11 ends 23 Ranger runs and 5 runs of the other four combined. 17 of the 23 boss losses
        come in the first 30 seconds of the wave.
      </p>
      <p>
        Table 2 compares the builds of winning runs. Entering wave 11, a winning Ranger has a median
        31 max HP, 1 armor and 4% dodge, the lowest of the five on all three. Entering wave 20 it
        has 61, 4 and 9%. It also deals more damage than every character except the Well-Rounded.
        The Ranger&apos;s rules push every build the same way: it gains 25% less max HP and can only
        use ranged weapons. We wrote those rules from the character&apos;s public description
        (section 1), so this finding also depends on how faithful that version is.
      </p>
      <figure className="fig wide">
        <div className="fig-main">
          <div className="tbl">
            <table className="stack">
              <thead>
                <tr>
                  <th>Character</th>
                  <th className="n">Max HP, wave 11</th>
                  <th className="n">Armor, wave 11</th>
                  <th className="n">Dodge, wave 11</th>
                  <th className="n">Max HP, wave 20</th>
                  <th className="n">Armor, wave 20</th>
                  <th className="n">Dodge, wave 20</th>
                  <th className="n">Damage per second, wave 20</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Knight</td>
                  <td className="n">47</td>
                  <td className="n">20</td>
                  <td className="n">18%</td>
                  <td className="n">83</td>
                  <td className="n">38</td>
                  <td className="n">41%</td>
                  <td className="n">3,988</td>
                </tr>
                <tr>
                  <td>Bull</td>
                  <td className="n">68</td>
                  <td className="n">17</td>
                  <td className="n">24%</td>
                  <td className="n">92</td>
                  <td className="n">24</td>
                  <td className="n">57%</td>
                  <td className="n">496</td>
                </tr>
                <tr>
                  <td>Demon</td>
                  <td className="n">72</td>
                  <td className="n">3</td>
                  <td className="n">18%</td>
                  <td className="n">174</td>
                  <td className="n">8</td>
                  <td className="n">40%</td>
                  <td className="n">11,834</td>
                </tr>
                <tr>
                  <td>Well-Rounded</td>
                  <td className="n">54</td>
                  <td className="n">7</td>
                  <td className="n">6%</td>
                  <td className="n">86</td>
                  <td className="n">16</td>
                  <td className="n">14%</td>
                  <td className="n">19,271</td>
                </tr>
                <tr>
                  <td>Ranger</td>
                  <td className="n">31</td>
                  <td className="n">1</td>
                  <td className="n">4%</td>
                  <td className="n">61</td>
                  <td className="n">4</td>
                  <td className="n">9%</td>
                  <td className="n">15,481</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <figcaption>
          <span>
            <b>Table 2</b>Builds of the 3,260 winning test runs as they entered waves 11 and 20,
            medians per character.
          </span>
        </figcaption>
      </figure>
      <figure className="fig">
        <div className="fig-main">
          <h4>
            <b>Fig. 6</b>Lost runs enter their last wave with 69% to 87% of the winners&apos; damage
          </h4>
          <BuildCompareChart />
        </div>
        <figcaption>
          <span>
            Each lost run&apos;s build as it entered the wave it was lost on, as a share of the
            median winning build at the same wave. Values are the median over lost runs.
          </span>
          <div className="legend">
            <span>
              <i style={{ background: 'var(--ink)', borderRadius: '50%' }} />
              Winning runs, same wave
            </span>
            <span>
              <i style={{ background: 'var(--red)', borderRadius: '50%' }} />
              Lost runs
            </span>
          </div>
        </figcaption>
      </figure>
      <p>
        Lost runs enter their last wave behind winning runs at the same wave, by less than the gap
        between characters (Fig. 6). A lost Ranger run has a median 94% of the max HP and 85% of the
        damage of Ranger runs that won at that wave. The Well-Rounded is the exception: its lost
        runs have 69% of the winners&apos; damage, which fits its losses to crowded waves 18 and 19.
      </p>
      <p>
        The agent loses as the Ranger with builds close to the ones it wins with. Either the Ranger
        is the weakest character on Danger 5, or our agent plays it worse than the others. Section 7
        describes a test that separates the two.
      </p>

      <h3>The Bull, Knight and Ranger agents each settle on one build</h3>
      <p>
        The Bull buys Plant, Alien Worm and Dynamite, each in 96% of its runs. The Knight buys a
        sword in 681 of 700 runs and a Helmet in 648, armor that also raises its melee damage. The
        Ranger buys an SMG in 698. The Demon and the Well-Rounded spread across more weapons: their
        most common, the Hatchet, appears in 53% and 62% of their runs. The agents also reroll the
        shop 24 to 57 times a run on average, most often as the Ranger.
      </p>
      <p>
        Fig. 7 shows which builds our agents settled on and win with. Agents that always make the
        same choices can settle on a build that is good enough rather than the best one, so this is
        not a ranking of builds. It also does not show which builds players pick. Comparing the two
        needs player data, as report 01 describes.
      </p>
      <figure className="fig wide">
        <div className="fig-main">
          <BuysGridChart />
        </div>
        <figcaption>
          <span>
            <b>Fig. 7</b>Share of test runs in which each agent bought a weapon or item at least
            once. The first two rows of each list are weapons. The Bull uses none.
          </span>
        </figcaption>
      </figure>

      <h2 id="p-replays">
        <small>6</small>Replays: five runs, recorded decision by decision
      </h2>
      <p>
        We recorded five test runs with the final agents, one frame per steering decision, and
        checked that each recording ends exactly as the same run does in the test. Fig. 8 plays the
        last 30 seconds of each. Two are wins and three are losses, chosen to show the waves where
        section 5 says runs are lost.
      </p>
      <figure className="fig wide">
        <div className="fig-main">
          <BrotatoReplayPlayer />
        </div>
        <figcaption>
          <span>
            <b>Fig. 8</b>The last 30 seconds of five test runs, as the simulation played them, at
            real speed. Red is the agent and its recent path, black dots are enemies, large black
            discs are elites and bosses, grey rings are enemy projectiles. One frame per steering
            decision, 15 a second.
          </span>
        </figcaption>
      </figure>
      <p>
        <b>Knight, wave 20, won.</b> The Knight enters the boss wave with six swords, 107 max HP and
        47 armor. It stays a median 133 pixels from the nearest boss and never drops below 99 HP in
        the last 30 seconds. It kills one boss 55 seconds into the wave, which ends the run.
      </p>
      <p>
        <b>Ranger, wave 20, lost.</b> This Ranger enters the boss wave with six guns and over 21,000
        damage per second, more than six times the Knight&apos;s. It also has 33 max HP and 9 armor,
        and dies 18 seconds into the wave with both bosses alive. Section 5 shows that this is the
        Ranger&apos;s usual boss loss: strong damage, low HP, an early death.
      </p>
      <p>
        <b>Ranger, wave 11, lost.</b> The first elite wave of the run. The Ranger enters it with 34
        max HP, 4 armor and 3% dodge, stays a median 428 pixels from the elite, and dies with 11
        seconds left.
      </p>
      <p>
        <b>Well-Rounded, wave 19, lost.</b> A melee build with 1,808 damage per second, about a
        ninth of the median winning Well-Rounded run entering wave 19 (16,799). Up to 113 enemies
        are alive at once, and the run ends 8 seconds before the wave does.
      </p>
      <p>
        <b>Bull, wave 20, won.</b> The Bull has no weapons and cannot kill the bosses quickly, so it
        has to survive all 90 seconds. It enters with 102% extra speed and 40% dodge, and finishes
        with 72 of 93 HP.
      </p>

      <h2 id="p-next">
        <small>7</small>What we would test next
      </h2>
      <ol>
        <li>
          <b>Replay test runs in the real game.</b> This is the first check every result here
          depends on. As in report 01, we would replay the first 32 test runs of each character and
          compare wins and the character ranking.
        </li>
        <li>
          <b>Separate the Ranger&apos;s rules from our agent.</b> Give the Ranger the other
          characters&apos; max HP gain in the simulation and replay its 700 test runs. If most of
          the 10-point gap closes, the HP rule is the cause. If it does not, the agent is.
        </li>
        <li>
          <b>Find what reversed the method comparison.</b> Retrain the readable controllers of
          section 2 with the fixes of section 3 that apply to them: the real reroll price, the
          corrected scoring, the corrected danger inputs and offers tried in a copy of the run. If
          they still win far fewer runs than the neural-network agents, the game is the cause. If
          the gap closes, our fixes were.
        </li>
        <li>
          <b>Check the boss rule.</b> In the simulation, killing one of the two Danger 5 bosses ends
          the run, so the second boss adds danger but never has to die. If the real game does the
          same, a designer would want to know whether that is intended.
        </li>
        <li>
          <b>Look at waves 18 and 19 for the Well-Rounded.</b> Its losses there come with up to 113
          enemies alive and low damage. Counting enemies alive per wave for each character would
          show whether these waves outpace melee builds in general.
        </li>
      </ol>

      <h2 id="p-limits">
        <small>8</small>What these results do not cover
      </h2>
      <ul>
        <li>
          No run has been replayed in the real game. The simulation is a third party&apos;s
          reimplementation, and the project&apos;s own agent won 84.4% of 64 simulated runs and 4 of
          8 real-game runs. In report 01 the real game cost our agents 13 points. We do not know the
          cost here.
        </li>
        <li>
          The Well-Rounded and the Ranger are our own versions, built from public descriptions and
          not checked against the game.
        </li>
        <li>
          All runs are Danger 5, with one starting weapon per character. Other difficulties and
          starting weapons were not tested.
        </li>
        <li>
          The agents are deterministic: on the same run they make the same choices. A player&apos;s
          mistakes are not modeled, so the win rates describe what the game allows, not how often
          players win.
        </li>
        <li>
          The figures for problems found during development (section 3) come from checking sets of
          100 to 600 runs, smaller than the test sets.
        </li>
        <li>
          Fig. 3 replays saved agents on the current code, which includes the fixes in section 3. It
          shows each agent as saved, not the win rates we measured at the time.
        </li>
      </ul>
    </PaperShell>
  );
}
