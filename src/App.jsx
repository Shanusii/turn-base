import { GameProvider, useGame } from './context/GameContext';
import TitleScreen from './screens/TitleScreen';
import CharacterSelect from './screens/CharacterSelect';
import VsScreen from './screens/VsScreen';
import BattleScreen from './screens/BattleScreen';

const Game = () => {
  const { gameState } = useGame();

  switch (gameState.view) {
    case 'TITLE':
      return <TitleScreen />;
    case 'CHARACTER_SELECT':
      return <CharacterSelect />;
    case 'VS':
      return <VsScreen />;
    case 'BATTLE':
    case 'VICTORY':
    case 'DEFEAT':
      return <BattleScreen />;
    default:
      return <TitleScreen />;
  }
};

function App() {
  return (
    <GameProvider>
      <Game />
    </GameProvider>
  );
}

export default App;
