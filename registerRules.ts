import { choosing, termIs } from '@civ-clone/core-deal/criteria';
import Effect from '@civ-clone/core-rule/Effect';
import Embassy from '@civ-clone/base-unit-action-establish-embassy/Embassy';
import EmbassyTerm from './EmbassyTerm';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import TermCarriedOut from '@civ-clone/core-deal/Rules/TermCarriedOut';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { hasOwnEmbassy } from '@civ-clone/base-diplomacy/lib/embassy';

/** Embassies as a term in `game`: letting another player have one. */
export const register = (game: Game): void => {
  // An embassy may be saved in a game where no unit establishes them.
  game.classes.register(Embassy, EmbassyTerm);

  // One a wonder gives doesn't count: it can be lost.
  const canGive = (from: Player, to: Player): boolean =>
    from !== to &&
    !hasOwnEmbassy({ interactionRegistry: game.interactions }, to, from);

  game.rules.register(
    new TermChoices(
      'base-deal-term-embassy:choices',
      choosing(EmbassyTerm),
      new Effect((from: Player, to: Player): Term[] =>
        canGive(from, to) ? [new EmbassyTerm(from, to)] : []
      )
    ),
    new TermValid(
      'base-deal-term-embassy:valid',
      termIs(EmbassyTerm),
      new Effect((term: Term): boolean => canGive(term.from(), term.to()))
    ),
    new TermCarriedOut(
      'base-deal-term-embassy:carried-out',
      termIs(EmbassyTerm),
      new Effect((term: Term): void => {
        game.interactions.register(
          new Embassy(term.to(), term.from(), game.rules, game.turn)
        );
      })
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
