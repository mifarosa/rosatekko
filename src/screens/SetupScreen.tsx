import { Setup } from '../app/storage';
import { PENALTY_LIMIT } from '../engine/match';
import { difficultyNames } from '../strings';
import { ActionButton, Choice } from '../ui/Buttons';
import { Page } from '../ui/Page';

interface Props {
  setup: Setup;
  onChange: (setup: Setup) => void;
  onStart: () => void;
  onBack: () => void;
}

export function SetupScreen({ setup, onChange, onStart, onBack }: Props) {
  return (
    <Page title="Yeni oyun" onBack={onBack} footer={<ActionButton text="Oyunu başlat" onPress={onStart} />}>
      <Choice
        title="Kaç komşuyla oynayacaksın?"
        value={setup.rivals}
        onChange={(rivals) => onChange({ ...setup, rivals })}
        options={[
          { value: 1, label: '1', note: 'Perihan Teyze' },
          { value: 2, label: '2', note: 'Perihan Teyze ve Rıza Bey' },
          { value: 3, label: '3', note: 'Perihan Teyze, Rıza Bey ve Defne' },
        ]}
      />
      <Choice
        title="Komşular ne kadar iyi oynasın?"
        value={setup.difficulty}
        onChange={(difficulty) => onChange({ ...setup, difficulty })}
        options={[
          { value: 'easy', label: difficultyNames.easy, note: 'Rastgele oynar, masaya vurmayı sık sık unuturlar.' },
          { value: 'medium', label: difficultyNames.medium, note: 'Büyük taşlardan önce kurtulurlar.' },
          { value: 'hard', label: difficultyNames.hard, note: 'Çift kovalar, bitirmene izin vermezler.' },
        ]}
      />
      <Choice
        title="Oyun ne kadar sürsün?"
        value={setup.length}
        onChange={(length) => onChange({ ...setup, length })}
        options={[
          { value: 'single', label: 'Tek el', note: 'Istakasını ilk boşaltan kazanır.' },
          { value: 'long', label: 'Uzun oyun', note: `Elde kalan taşlar ceza yazar. Biri ${PENALTY_LIMIT} cezaya ulaşınca en az cezalı olan kazanır.` },
        ]}
      />
    </Page>
  );
}
