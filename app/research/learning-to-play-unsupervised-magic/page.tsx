import type { Metadata } from 'next';
import Link from 'next/link';
import {
  EarlyLossBarsChart,
  LiveGapChart,
  LossesByWaveChart,
  PatchComparisonChart,
  StartersDumbbellChart,
  StrandsCanvas,
} from '@/components/Paper01Charts';
import { PaperShell } from '@/components/PaperShell';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Learning to play Unsupervised Magic',
  description:
    'We trained an agent for each of the four characters in our own 20-wave roguelite. They win 73% of 1,536 unseen runs in simulation, and 77 of 128 replayed in the real game.',
  alternates: {
    canonical: `${SITE.origin}/research/learning-to-play-unsupervised-magic/`,
  },
  openGraph: {
    title: `Learning to play Unsupervised Magic · ${SITE.lab}`,
    description:
      'We trained an agent for each of the four characters in our own 20-wave roguelite. They win 73% of 1,536 unseen runs in simulation, and 77 of 128 replayed in the real game.',
    url: `${SITE.origin}/research/learning-to-play-unsupervised-magic/`,
    images: [{ url: '/assets/img/og.jpg', width: 1200, height: 630 }],
  },
};

export default function Paper01Page() {
  return (
    <PaperShell
      kickerBold="Report 01"
      kickerRest={`December 2026 · ${SITE.lab}`}
      title={
        <>
          Learning to play <em>Unsupervised Magic</em>
        </>
      }
      dek="We trained an agent for each of the four characters in our own 20-wave roguelite. They win 73% of 1,536 unseen runs in simulation, and 77 of 128 replayed in the real game. Their runs show a weak character, a weak opening spell, and what our December 5 difficulty patch changed."
      meta={[
        { dt: 'Game', dd: 'Unsupervised Magic, Normal difficulty' },
        { dt: 'Agents', dd: 'One per character, four in all' },
        { dt: 'Evaluation', dd: '1,536 runs unseen in training and selection, random starting spell' },
        { dt: 'Result', dd: '1,120 runs won, 73%' },
      ]}
      coverClassName="cover"
      cover={
        <img
          src="/assets/img/plate.png"
          alt="Unsupervised Magic cover art, reduced to a one-bit plate"
          width={1680}
          height={945}
        />
      }
      coverCaption={
        <>
          <b>Cover</b>Unsupervised Magic, our own game and the subject of this report.
        </>
      }
      toc={[
        { id: 'p-abstract', label: 'Summary' },
        { id: 'p-game', label: '1 The game' },
        { id: 'p-agents', label: '2 Seven decisions' },
        { id: 'p-results', label: '3 Win rates' },
        { id: 'p-findings', label: '4 Where runs are lost' },
        { id: 'patch-report', label: '5 The December 5 patch' },
        { id: 'p-next', label: '6 Next tests' },
        { id: 'p-limits', label: '7 Limits' },
      ]}
    >
      <div className="abstract" id="p-abstract">
        <p className="label">Summary</p>
        <p>
          We trained one agent for each of the four characters in Unsupervised Magic, our own
          20-wave roguelite. On 1,536 runs that no part of training or selection saw, each starting
          from a random spell, they win 87% as the Bloodbound, 86% as the Spellbroker, 76% as the
          Rooted Sage and 42% as the Hermit, in simulation. Their runs show three things about the
          game. Two in three lost runs end by wave 7. The Gravity Bolt opener is weak, and the
          Hermit wins least, though we have not yet separated its rule from our agent as the cause.
          A December 5 patch cut wave 7 deaths from 101 to 60 in simulation, and we found no change
          in the win rate. The agents play a simulation that reproduces the game&apos;s random draws
          and update order, which we checked fight by fight against the real game. Replayed in the
          real game, the agents win 77 of 128 test runs against 94 in simulation, and the four
          characters rank the same. The spell and patch findings have not been checked in the real
          game.
        </p>
      </div>

      <h2 id="p-game">
        <small>1</small>The game: 20 waves, four wizards, one starting spell
      </h2>
      <p>
        Unsupervised Magic is our survivors-style arena roguelite. The player steers a small wizard
        through 20 waves of magical hordes while spells cast themselves. A wave lasts under a
        minute. Wave 20 is a three-phase boss.
      </p>
      <p>
        Between waves the player shops from six offers, each of which they can buy, lock, reroll or
        sell. Each level-up offers a choice of lessons. A build holds up to five spells, each with
        rune sockets, and two spells can fuse into a stronger one. The version studied has 22 base
        spells, 23 fusions and 118 items. A run starts with one spell. The game suggests one for
        each wizard, and the player can pick any of 21.
      </p>
      <p>Each of the four wizards changes a rule of the game.</p>
      <div className="wizards">
        <div className="wiz">
          <b>The Spellbroker</b>
          <i>Every coin is a spell not yet cast.</i>
          <span>Earns 10% interest on banked coins each wave, with 30% less wave pay.</span>
        </div>
        <div className="wiz">
          <b>The Hermit</b>
          <i>One flame, fed well.</i>
          <span>
            Five rune sockets per spell, but damage and healing are divided between equipped
            spells.
          </span>
        </div>
        <div className="wiz">
          <b>The Rooted Sage</b>
          <i>Stand firm. Say it twice.</i>
          <span>
            Standing still builds up to 40% more damage and makes casts echo; moving costs 25%.
          </span>
        </div>
        <div className="wiz">
          <b>The Bloodbound</b>
          <i>Every spell has its price.</i>
          <span>Above half health, every cast costs 3% of max HP and hits 50% harder.</span>
        </div>
      </div>
      <figure className="fig wide shot">
        <div className="fig-main">
          <img
            src="/assets/img/boss.webp"
            alt="The Hermit fighting the wave 20 boss in the real game"
            loading="lazy"
            width={720}
            height={471}
          />
        </div>
        <figcaption>
          <span>
            <b>Wave 20</b>The real game: our first Hermit agent against the Archivist Colossus,
            steering from the game&apos;s own state.
          </span>
        </figcaption>
      </figure>

      <h2 id="p-agents">
        <small>2</small>Seven decisions behind the agents
      </h2>
      <p>
        Each of these decisions is there so that a pattern in the agents&apos; runs comes from the
        game itself. A pattern that comes from how an agent was trained would send a designer after
        a problem the game does not have. Four of them fixed problems we measured, and those
        sections give the number. For the other three, we did not measure the problem they guard
        against.
      </p>
      <h3>Agents train in a simulation that is checked against the real build</h3>
      <p>
        An agent needs millions of decisions to learn, and the game runs at close to real time. Our
        agents train in a simulation of the game. Playing all 1,536 test runs in this report took
        5.4 minutes on one desktop computer.
      </p>
      <p>
        Our first simulation approximated the game, and agents trained on it learned a fight the
        game does not have. On December 5 they won 38 of 48 runs in that simulation and 10 of the
        same 48 in the real game (Fig. 1). We rebuilt it to draw every random number from the same
        streams as the game, in the same order, and to update enemies, spells and the wizard in the
        game&apos;s order within each step. The shop, the level-up lessons and the wizard&apos;s
        stats are rolled and computed the way the game does them.
      </p>
      <p>
        We check the simulation against the game in three ways. Fixed scenes are compared value by
        value after every action. Whole shopping phases are compared after every purchase, reroll
        and sale. 228 whole waves, from wave 2 to wave 15, are played by the same scripted wizard in
        both. In all 228, no rule differed, and the wizard either died on the same action in both or
        survived in both.
      </p>
      <p>
        One difference remains. The game computes in 64-bit numbers and the simulation in 32-bit,
        which keeps it fast. When a hundred enemies crowd the wizard in waves 12 and 15, the
        rounding difference grows, and the two engines count different kills in some fights. The
        mean difference is under 1 kill in 280, with no lean in either direction. The final check is
        the agent playing the real game, which section 3 reports (Fig. 1).
      </p>
      <h3>Agents see only what a player sees</h3>
      <p>
        Agents act on what is on screen and on the moves the game allows. They have no access to the
        game&apos;s hidden state. Any strategy they find is one a player could find, which is what a
        designer needs to know.
      </p>
      <p>
        One of our earlier controllers planned its moves from the simulation&apos;s full internal
        state, including where each enemy and projectile was about to go. It won 43% to 57% of
        development runs across the four characters. We dropped it, because a strategy built on
        information the player never sees says nothing about what players can do.
      </p>
      <h3>Every parameter has a name</h3>
      <p>
        Each agent scores every move the game allows and takes the highest-scoring one. Steering
        scores the directions the wizard can move. Shopping scores each offer and each level-up
        lesson. Both scores are weighted sums of named features of the screen and the current build,
        and each character has its own few hundred weights. When an agent does something surprising,
        we can read which weights caused it. That lets us separate a finding about the game from a
        quirk of training before we report it.
      </p>
      <p>
        We train the weights by evolutionary search. Each round plays a population of slightly
        changed copies of the agent on fresh training runs, keeps the best quarter, and moves the
        agent toward their average. Steering and shopping are trained separately. Where it helped,
        the opening waves, the middle waves and the boss get weights of their own.
      </p>
      <p>
        Before these agents, we trained neural-network agents with PPO (Proximal Policy
        Optimization), a standard reinforcement learning method, on the same simulation. The
        readable agents beat them on the same runs (section 3). On Brotato the comparison went the
        other way (<Link href="/research/learning-to-play-brotato#p-start">report 02, section 2</Link>
        ), so we do not read this as a general result about the two methods.
      </p>
      <h3>Training draws a random starting spell</h3>
      <p>
        Each training run starts from a random spell. An agent trained on one opener learns habits
        that suit that opener and fail with others. Table 1 shows what this cost our first agents.
      </p>
      <h3>Winning counts first, progress second</h3>
      <p>
        Agents are scored first on whether they win and second on how far they get. Scored on
        progress alone, an agent can learn to survive early waves as long as possible. Scored on
        wins, it learns to finish runs.
      </p>
      <h3>Training, checking and reporting use separate runs</h3>
      <p>
        Training plays fresh runs each round. We keep a change to an agent only if it wins more on a
        second set of runs held back for checking. Every number in this report comes from a third
        set that no part of training or selection saw. The rule comes from an early Hermit
        controller that won 58.8% of the 80 runs it was tuned on and 19.5% of 128 fresh runs.
        Tuning on the same runs you report hides that kind of gap.
      </p>
      <h3>Three checks for exploits</h3>
      <p>
        An agent that exploits a bug in the simulation would report a problem the real game does not
        have.
      </p>
      <ol>
        <li>
          <b>The enemy limit.</b> The game never has more than 160 enemies alive and skips new
          spawns while the arena is full. An agent could learn to keep the arena full of weak
          enemies so that dangerous ones never arrive. Every run in this report allows up to 512
          enemies, which leaves less room for that trick. Replayed at the game&apos;s own limit of
          160, the agents win 1,114 of the 1,536 test runs against 1,120 at 512. We found no
          difference: −0.4 points (−1.0 to +0.3).
        </li>
        <li>
          <b>Two implementations.</b> We run each agent in two independent implementations and
          require them to choose the same action at every step of real runs. A bug in either one
          shows up as a disagreement.
        </li>
        <li>
          <b>The real game.</b> We replay test runs in the real game and compare them with the
          simulation wave by wave (section 3).
        </li>
      </ol>

      <h2 id="p-results">
        <small>3</small>The agents win 73% in simulation and 60% in the real game
      </h2>
      <p>
        On 384 unseen runs per character, each with a random starting spell, the agents win 1,120 of
        1,536.
      </p>
      <figure className="fig wide">
        <div className="fig-main">
          <div className="tbl">
            <table className="stack">
              <thead>
                <tr>
                  <th>Character</th>
                  <th className="n">First agent, own opener</th>
                  <th className="n">First agent, random</th>
                  <th className="n">Final agent, random</th>
                  <th className="n">Gain</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Bloodbound</td>
                  <td className="n">65.1%</td>
                  <td className="n">57.8%</td>
                  <td className="n">
                    <b>87.2%</b>
                  </td>
                  <td className="n">+29 (24 to 35)</td>
                </tr>
                <tr>
                  <td>Spellbroker</td>
                  <td className="n">81.8%</td>
                  <td className="n">57.0%</td>
                  <td className="n">
                    <b>86.2%</b>
                  </td>
                  <td className="n">+29 (24 to 35)</td>
                </tr>
                <tr>
                  <td>Rooted Sage</td>
                  <td className="n">72.9%</td>
                  <td className="n">60.9%</td>
                  <td className="n">
                    <b>75.8%</b>
                  </td>
                  <td className="n">+15 (9 to 21)</td>
                </tr>
                <tr>
                  <td>Hermit</td>
                  <td className="n">62.0%</td>
                  <td className="n">21.1%</td>
                  <td className="n">
                    <b>42.4%</b>
                  </td>
                  <td className="n">+21 (16 to 27)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <figcaption>
          <span>
            <b>Table 1</b>Win rates on 384 unseen runs per character. The gain, in points with a 95%
            interval, compares the two random-opener columns on the same runs.
          </span>
        </figcaption>
      </figure>
      <p>
        Each of the first agents was trained on a single opener. Given a random opener, they lost
        between 7 and 41 points. Training on every opener recovered that loss and more for three
        characters, and recovered half of it for the Hermit. The final win rates have 95% intervals
        of 82% to 89% for the Spellbroker, 84% to 90% for the Bloodbound, 71% to 80% for the Rooted
        Sage and 38% to 47% for the Hermit.
      </p>
      <p>
        On the same 384 runs per character, each starting with the game&apos;s suggested spell, the
        PPO neural-network agents of section 2 won 46% as the Spellbroker, 28% as the Bloodbound,
        17% as the Rooted Sage and 18% as the Hermit. The first readable agents won 82%, 65%, 73%
        and 30% on those runs.
      </p>
      <p>
        The Hermit was the hardest character to train. Our first Hermit agent learned to leave every
        new spell unequipped. That suited its own opener and lost runs that started with a weak one.
        We compared ten training approaches on the same 320 checking runs and kept the best, which
        doubled the first agent&apos;s wins on unseen runs. The best Hermit agent still trails the
        other three characters by more than 30 points. Section 4 asks whether that gap comes from
        the Hermit&apos;s rule or from our agent.
      </p>
      <h3 id="r-live">
        In the real game the agents win 77 of 128 runs, and the characters rank the same
      </h3>
      <p>
        We replayed the first 32 test runs of each character in the real game, at the game&apos;s
        own limit of 160 enemies. The agent steered from the game&apos;s own state, and its shop
        choices were replayed from the simulated run, so both engines fought each wave with the same
        build. No replayed shop choice differed from the simulated run. The agents won 94 of the 128
        runs in simulation and 77 in the game, a gap of 13 points (7 to 20). The four characters
        rank the same in both, and the Hermit is last in both, with 5 wins in the game against 19 to
        29 for the other three (Fig. 1).
      </p>
      <figure className="fig">
        <div className="fig-main">
          <h4>
            <b>Fig. 1</b>The gap to the real game fell from 58 points to 13
          </h4>
          <LiveGapChart />
        </div>
        <figcaption>
          <span>
            Runs won in simulation and in the real game. Below the line, the first 32 test runs per
            character, 128 in all. Above it, our December 5 check: 48 runs with the first simulation
            and the agents of that time. Counts are wins in simulation, then in the game.
          </span>
          <div className="legend">
            <span>
              <i style={{ background: 'var(--ink)', borderRadius: '50%' }} />
              Simulation
            </span>
            <span>
              <i style={{ background: 'var(--end)', borderRadius: '50%' }} />
              Real game
            </span>
          </div>
        </figcaption>
      </figure>
      <p>
        Within a wave the two engines agree closely. Over the 1,867 waves fought in both, kills in
        the game average 99.6% of kills in simulation (99.0% to 100.1%). The wizard takes about a
        quarter more damage in the game, 16.3 per wave against 13.1, and loses 2.1% of waves against
        1.1% in simulation. A lost wave ends the run, so these extra losses make up the 13-point
        gap. Thirty of the 40 waves lost in the game were waves 2 to 7, where most runs end in
        simulation too (section 4).
      </p>
      <p>
        With the same scripted actions, the two engines agree (section 2). The extra damage appears
        once the agent steers from the game&apos;s own state, and we have not yet found which part
        of that state differs. Our December 5 check, before the rebuild, found a much larger gap: 38
        wins in simulation and 10 in the game, of 48 runs. The win rates in this report are
        simulation results. The ranking of the characters held in the game; we have not checked the
        spell and patch comparisons there.
      </p>

      <h2 id="p-findings">
        <small>4</small>Most losses come early, and the Hermit loses most
      </h2>
      <p>
        The same 1,536 runs work as a survey of the game: 1,120 won and 416 lost, each a complete
        run from wave 1.
      </p>
      <figure className="fig wide">
        <div className="fig-main">
          <StrandsCanvas />
        </div>
        <figcaption>
          <span>
            <b>Fig. 2</b>Every run the agents played. One line is one run, and it stops where the
            run ended.
          </span>
          <span className="key">
            <i />
            Run lost
          </span>
        </figcaption>
      </figure>

      <h3 id="r-waves">Two in three lost runs end by wave 7</h3>
      <p>
        Of the 416 lost runs, 271 end by wave 7 and 61 at the boss. With a random opener, most lost
        runs are decided in the early game, because that is where a weak first spell fails.
      </p>
      <figure className="fig">
        <div className="fig-main">
          <h4>
            <b>Fig. 3</b>Where runs end
          </h4>
          <LossesByWaveChart />
        </div>
        <figcaption>
          <span>Lost runs by the wave they ended on, 1,536 runs</span>
          <div className="legend">
            <span>
              <i style={{ background: 'var(--mute)', opacity: 0.6 }} />
              Spellbroker, Bloodbound and Rooted Sage
            </span>
            <span>
              <i style={{ background: 'var(--end)' }} />
              Hermit
            </span>
          </div>
        </figcaption>
      </figure>

      <h3 id="doubling-the-hermit">
        The Hermit wins 42%, more than 30 points behind the other three
      </h3>
      <p>
        The Hermit wins 163 of 384 runs. The other three characters win 76% to 87%, and the
        Hermit&apos;s 95% interval, 38% to 47%, does not overlap any of theirs. 121 of its 221
        losses end by wave 7.
      </p>
      <p>
        The Hermit&apos;s rule divides damage and healing by the number of equipped spells. One
        spell hits at full strength, and two spells hit at half strength each. A strong first spell
        can carry a run alone. A weak first spell cannot, and adding a second spell to help halves
        both. The runs fit that reading. Starting with Boulder, Void Orb, Summon Wisp or Flame Ring,
        the Hermit wins 47 of 70 runs. With Magic Missile it wins 1 of 19, while the other three
        characters win 43 of 57 with the same spell.
      </p>
      <p>
        The runs do not rule out our agent as the cause. Either the rule makes the Hermit the
        weakest character, or our agent plays it worse than the other three. The Hermit was also the
        hardest character to train (section 3). Section 6 describes a test that separates the two.
      </p>
      <figure className="fig">
        <div className="fig-main">
          <h4>
            <b>Fig. 4</b>Same spell, different character
          </h4>
          <StartersDumbbellChart />
        </div>
        <figcaption>
          <span>
            Win rate by random starting spell; counts are the Hermit&apos;s wins, 13 to 25 runs per
            spell
          </span>
          <div className="legend">
            <span>
              <i style={{ background: 'var(--ink)', borderRadius: '50%' }} />
              Spellbroker, Bloodbound and Rooted Sage
            </span>
            <span>
              <i style={{ background: 'var(--end)', borderRadius: '50%' }} />
              Hermit
            </span>
          </div>
        </figcaption>
      </figure>
      <p>
        The game suggests Ember Lance as the Hermit&apos;s first spell. Our first Hermit agent was
        trained to play one spell well. It chose Void Orb after trying every starting spell on 56
        runs and comparing the best three on 160 others. On the test runs it won 238 of 384 starting
        with Void Orb and 117 starting with Ember Lance. The final agent, trained on every starter,
        won 11 of 21 Ember Lance starts and 12 of 19 Void Orb starts, too few runs to tell the two
        spells apart. The suggested spell cost the most for the agent that played the way the
        Hermit&apos;s rule encourages, with one spell carrying the run.
      </p>

      <h3 id="r-starters">The best starting spell wins nearly twice as often as the worst</h3>
      <p>
        Across all four characters, runs that start with Void Orb win 66 of 76, 87% (77 to 93), and
        only 4 are over by wave 7. Runs that start with Gravity Bolt win 34 of 76, 45% (34 to 56),
        and 39 are over by wave 7. The next weakest openers are Blood Nova, with 37 of 68 runs won,
        Rime Pulse with 37 of 64 and Magic Missile with 44 of 76.
      </p>
      <figure className="fig">
        <div className="fig-main">
          <h4>
            <b>Fig. 5</b>Gravity Bolt starts end early
          </h4>
          <EarlyLossBarsChart />
        </div>
        <figcaption>
          <span>
            Share of runs over by wave 7, by starting spell, all characters, 52 to 100 runs each
          </span>
        </figcaption>
      </figure>
      <p>
        Gravity Bolt pulls enemies together, which pays off once another spell can hit the group. As
        the only spell in a new run, it has no other spell to pay off.
      </p>

      <h3 id="sample-report">
        We would test new Hermit openers and a stronger early Gravity Bolt
      </h3>
      <ol>
        <li>
          <b>The Hermit&apos;s weak openings.</b> We see three candidates. The game could suggest
          Void Orb instead of Ember Lance. The split could be softened for exactly two equipped
          spells. The five weakest openers could be raised for the Hermit only.
        </li>
        <li>
          <b>Gravity Bolt&apos;s early game.</b> Raise its damage or its pull radius for waves 1 to
          7.
        </li>
        <li>
          <b>Judge both changes by losses through wave 7.</b> 65% of lost runs end there, so that
          is the number each fix should move.
        </li>
      </ol>
      <p>
        Each candidate is a change to the game that the agents can replay on the same runs, with the
        other characters checked for side effects. Section 5 does this for a change we already
        shipped.
      </p>

      <h2 id="patch-report">
        <small>5</small>The December 5 patch cut wave 7 deaths by 41%, with no change in the win
        rate
      </h2>
      <p>
        On December 5 we shipped a patch to smooth a difficulty cliff at wave 7. It spread a jump in
        enemy density over waves 6 to 8 and staggered the arrival of new enemy types. We replayed
        the same 1,536 runs on the build before the patch and the build after it.
      </p>
      <ul>
        <li>
          <b>Wave 7 deaths fell.</b> They went from 101 to 60, a 41% drop (22 to 60 fewer deaths),
          and fell for every character.
        </li>
        <li>
          <b>We found no change in the win rate.</b> It moved +0.7 points (−1.2 to +2.7), and every
          character&apos;s interval includes zero.
        </li>
        <li>
          <b>We found no change in boss deaths.</b> They went from 52 to 61, a change of +9 (−11 to
          +29).
        </li>
      </ul>
      <figure className="fig wide">
        <div className="fig-main">
          <div className="tbl">
            <table className="stack">
              <thead>
                <tr>
                  <th>Character</th>
                  <th className="n">Before</th>
                  <th className="n">After</th>
                  <th className="n">Change</th>
                  <th className="n">Wave 7 deaths</th>
                  <th className="n">Boss deaths</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Spellbroker</td>
                  <td className="n">84.9%</td>
                  <td className="n">86.2%</td>
                  <td className="n">+1.3 (−1.8 to +4.4)</td>
                  <td className="n">19 → 14</td>
                  <td className="n">5 → 4</td>
                </tr>
                <tr>
                  <td>Bloodbound</td>
                  <td className="n">86.5%</td>
                  <td className="n">87.2%</td>
                  <td className="n">+0.8 (−2.2 to +3.7)</td>
                  <td className="n">14 → 7</td>
                  <td className="n">4 → 10</td>
                </tr>
                <tr>
                  <td>Rooted Sage</td>
                  <td className="n">77.9%</td>
                  <td className="n">75.8%</td>
                  <td className="n">−2.1 (−5.8 to +1.7)</td>
                  <td className="n">9 → 4</td>
                  <td className="n">10 → 16</td>
                </tr>
                <tr>
                  <td>Hermit</td>
                  <td className="n">39.6%</td>
                  <td className="n">42.4%</td>
                  <td className="n">+2.9 (−2.4 to +8.1)</td>
                  <td className="n">59 → 35</td>
                  <td className="n">33 → 31</td>
                </tr>
                <tr>
                  <td>
                    <b>All four</b>
                  </td>
                  <td className="n">72.2%</td>
                  <td className="n">72.9%</td>
                  <td className="n">+0.7 (−1.2 to +2.7)</td>
                  <td className="n">
                    <b>101 → 60</b>
                  </td>
                  <td className="n">52 → 61</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <figcaption>
          <span>
            <b>Table 2</b>Win rate before and after the patch, 384 runs per character per build.
            Change is in points with a 95% interval; every interval includes zero.
          </span>
        </figcaption>
      </figure>
      <figure className="fig">
        <div className="fig-main">
          <h4>
            <b>Fig. 6</b>Wave 7 stopped being the deadliest wave
          </h4>
          <PatchComparisonChart />
        </div>
        <figcaption>
          <span>Runs that ended on each wave, of 1,536 per build</span>
          <div className="legend">
            <span>
              <i style={{ background: 'var(--end)' }} />
              Before the patch
            </span>
            <span>
              <i style={{ background: 'var(--done)' }} />
              After
            </span>
          </div>
        </figcaption>
      </figure>
      <h3>Of the 101 runs lost at wave 7, 47 now win</h3>
      <p>
        Both builds play the same runs, so we can follow each of the 101 runs that ended at wave 7
        before the patch. After it, 47 of them win. 33 still end at wave 7, 11 end one wave earlier
        at the denser wave 6, and 10 end later in the run. Total losses fell only from 427 to 416.
        The patch spread the difficulty across more waves, which is what we wanted from a pacing
        fix.
      </p>
      <h3>Smoothing the density did all of the work at wave 7</h3>
      <p>The patch had two parts. We played each part alone on the same runs.</p>
      <figure className="fig wide">
        <div className="fig-main">
          <div className="tbl">
            <table className="stack">
              <thead>
                <tr>
                  <th>Version</th>
                  <th className="n">Win rate</th>
                  <th className="n">Wave 7 deaths</th>
                  <th className="n">Boss deaths</th>
                  <th className="n">Win change</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Before the patch</td>
                  <td className="n">72.2%</td>
                  <td className="n">101</td>
                  <td className="n">52</td>
                  <td className="n" />
                </tr>
                <tr>
                  <td>Smooth the density only</td>
                  <td className="n">73.8%</td>
                  <td className="n">
                    <b>60</b>
                  </td>
                  <td className="n">49</td>
                  <td className="n">+1.6 (−0.3 to +3.4)</td>
                </tr>
                <tr>
                  <td>Stagger the new enemies only</td>
                  <td className="n">71.8%</td>
                  <td className="n">96</td>
                  <td className="n">63</td>
                  <td className="n">−0.4 (−1.6 to +0.8)</td>
                </tr>
                <tr>
                  <td>
                    <b>Both, as shipped</b>
                  </td>
                  <td className="n">72.9%</td>
                  <td className="n">
                    <b>60</b>
                  </td>
                  <td className="n">61</td>
                  <td className="n">+0.7 (−1.2 to +2.7)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <figcaption>
          <span>
            <b>Table 3</b>1,536 runs per version. Win change is in points with a 95% interval,
            against the build before the patch.
          </span>
        </figcaption>
      </figure>
      <p>
        The density change alone brings wave 7 deaths to 60, the same as the full patch. The stagger
        alone brings them to 96, a change of −5 (−10 to 0), and takes some enemy variety out of wave
        7. Boss deaths differ between the versions, from 49 to 63, but no version&apos;s change from
        52 falls outside its interval. If wave 7 needs its full enemy mix back, dropping the stagger
        keeps wave 7 deaths at 60.
      </p>
      <h3>Single runs flip between builds, so we judge totals</h3>
      <p>
        Between the two builds, 120 lost runs became wins and 109 wins became losses. A small change
        early in a run sends it down a different path. We therefore judge a change by totals over
        the same runs, with intervals, and never by a single run.
      </p>

      <h2 id="p-next">
        <small>6</small>What we would test next
      </h2>
      <ul>
        <li>
          <b>Separate the Hermit&apos;s rule from our agent.</b> Remove the Hermit&apos;s damage
          split in the simulation and replay its 384 test runs. If most of the 30-point gap closes,
          the rule is the cause. If it does not, the agent is.
        </li>
        <li>
          <b>Replay the spell and patch comparisons in the real game.</b> Only the character ranking
          has been checked there. Replaying the Gravity Bolt starts and both builds of the December
          5 patch would show whether those findings hold in the game.
        </li>
        <li>
          <b>Find where the extra damage in the real game comes from.</b> With the same scripted
          actions the engines agree, and with the agent steering the wizard takes about a quarter
          more damage in the game. Comparing what the agent sees in each engine, step by step, on
          the waves it lost only in the game would narrow down which part of the state differs.
        </li>
        <li>
          <b>Compare agents with players.</b> Player data would show where players quit compared
          with where agent runs end, and which builds players pick compared with which builds the
          agents win with. This report has no player data for Unsupervised Magic.
        </li>
      </ul>

      <h2 id="p-limits">
        <small>7</small>What these results do not cover
      </h2>
      <ul>
        <li>
          Win rates are measured in simulation. On 128 runs replayed in the real game, the agents
          won 13 points fewer (7 to 20), and the character ranking held (Fig. 1). The spell and
          patch comparisons were not replayed in the game.
        </li>
        <li>
          In the real-game runs, the agent steered in the game while its shop choices were replayed
          from simulation. We have not measured the agents shopping in the game.
        </li>
        <li>
          The simulation computes in 32-bit numbers where the game uses 64-bit. In crowded late
          waves this changes the kill count in some fights, by under 1 kill in 280 on average
          (section 2).
        </li>
        <li>
          We have not separated the Hermit&apos;s rule from our agent as the cause of its low win
          rate (section 4).
        </li>
        <li>
          Per-spell results rest on 13 to 25 runs per character and spell. That is enough to
          separate the best spells from the worst, and too few to rank spells with similar win
          rates.
        </li>
        <li>
          The agents in section 5 were trained on the build after the patch, so the comparison may
          favor that build.
        </li>
        <li>
          All results are on Normal difficulty, with up to 512 enemies alive where the game allows
          160 (section 2).
        </li>
      </ul>
    </PaperShell>
  );
}
