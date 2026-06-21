import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { HomeScreen }     from './screens/HomeScreen';
import { ScanScreen }     from './screens/ScanScreen';
import { ResultScreen }   from './screens/ResultScreen';
import { HistoryScreen }  from './screens/HistoryScreen';
import { HandbookScreen } from './screens/HandbookScreen';
import { PredictResult }  from './services/api';

type Screen = 'home' | 'scan' | 'result' | 'history' | 'handbook';
type TabName = 'home' | 'scan' | 'history' | 'handbook';

export default function App() {
  const [screen, setScreen]       = useState<Screen>('home');
  const [lastResult, setLastResult] = useState<PredictResult | null>(null);
  const [lastImageUri, setLastImageUri] = useState<string>('');

  const handleTabPress = (tab: TabName) => setScreen(tab);

  const handleResult = (result: PredictResult, imageUri: string) => {
    setLastResult(result);
    setLastImageUri(imageUri);
    setScreen('result');
  };

  return (
    <View style={styles.container}>
      {screen === 'home' && (
        <HomeScreen onTabPress={handleTabPress} />
      )}
      {screen === 'scan' && (
        <ScanScreen
          onTabPress={handleTabPress}
          onResult={handleResult}
        />
      )}
      {screen === 'result' && lastResult && (
        <ResultScreen
          result={lastResult}
          imageUri={lastImageUri}
          onTabPress={handleTabPress}
          onScanAgain={() => setScreen('scan')}
        />
      )}
      {screen === 'history' && (
        <HistoryScreen onTabPress={handleTabPress} />
      )}
      {screen === 'handbook' && (
        <HandbookScreen onTabPress={handleTabPress} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
