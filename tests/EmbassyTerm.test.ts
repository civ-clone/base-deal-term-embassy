import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Deal from '@civ-clone/core-deal/Deal';
import Effect from '@civ-clone/core-rule/Effect';
import Embassy from '@civ-clone/base-unit-action-establish-embassy/Embassy';
import EmbassyTerm from '../EmbassyTerm';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import TemporaryEmbassy from '@civ-clone/base-diplomacy/TemporaryEmbassy';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { checkDeal } from '@civ-clone/core-deal/settle';
import { choicesOf } from '@civ-clone/core-deal/terms';
import { expect } from 'chai';
import { hasEmbassy } from '@civ-clone/base-diplomacy/lib/embassy';
import register from '../registerRules';

const setUp = () => {
  const game = new Game(),
    [host, guest] = [new Player(game.rules), new Player(game.rules)],
    deal = (): Deal => new Deal(host, guest, new EmbassyTerm(host, guest));

  register(game);
  game.rules.register(new TermInRules(new Effect((): boolean => true)));

  return {
    deal,
    game,
    guest,
    has: (player: Player, other: Player): boolean =>
      hasEmbassy({ interactionRegistry: game.interactions }, player, other),
    host,
  };
};

describe('EmbassyTerm', (): void => {
  it('gives the other player an embassy with its giver, one way', async (): Promise<void> => {
    const { deal, game, guest, has, host } = setUp();

    await carryOut(deal(), game.rules);

    expect(has(guest, host)).equal(true);
    expect(has(host, guest)).equal(false);
  });

  it('is told to the game’s own rules', async (): Promise<void> => {
    const { deal, game } = setUp(),
      told: unknown[] = [];

    game.turn.set(7);
    game.rules.register(
      new Created(new Effect((interaction) => told.push(interaction)) as any)
    );
    await carryOut(deal(), game.rules);

    expect(told).length(1);
    expect(told[0]).instanceOf(Embassy);
    expect((told[0] as Embassy).when()).equal(7);
  });

  it('is exchanged with one from each', async (): Promise<void> => {
    const { game, guest, has, host } = setUp();

    await carryOut(
      new Deal(
        host,
        guest,
        new EmbassyTerm(host, guest),
        new EmbassyTerm(guest, host)
      ),
      game.rules
    );

    expect([has(guest, host), has(host, guest)]).eql([true, true]);
  });

  it('is there to give only until it is given, one way', async (): Promise<void> => {
    const { deal, game, guest, host } = setUp(),
      choices = (from: Player, to: Player): number =>
        choicesOf(from, to, EmbassyTerm, game.rules).length;

    expect(choices(host, guest)).equal(1);
    await carryOut(deal(), game.rules);

    expect(choices(host, guest)).equal(0);
    expect(checkDeal(deal(), game.rules)!.reason).equal('invalid');
    expect(choices(guest, host)).equal(1);
  });

  it('can be given to one who has it only from a wonder', (): void => {
    const { deal, game, guest, host } = setUp();

    game.interactions.register(
      new TemporaryEmbassy(guest, host, 'a wonder', game.rules, game.turn)
    );

    expect(checkDeal(deal(), game.rules)).equal(null);
  });

  it('is known to a saved game, with the embassy', (): void => {
    const { classes } = setUp().game;

    expect(classes.get('EmbassyTerm')).equal(EmbassyTerm);
    expect(classes.get('Embassy')).equal(Embassy);
  });
});
