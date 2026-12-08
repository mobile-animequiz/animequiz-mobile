import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

const colors = {
  sea: ['#102749', '#23688C'],
  sun: ['#422B58', '#B46358'],
  petal: ['#302447', '#844063'],
};

export default function GuestCover({ motif, height }) {
  return (
    <LinearGradient colors={colors[motif]} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={[styles.cover, { height }]}>
      <View style={styles.frame} />
      <View style={styles.speedLines}>
        {[42, 76, 110, 144].map((width) => <View key={width} style={[styles.speedLine, { width }]} />)}
      </View>
      {motif === 'sea' ? <View style={[styles.symbol, styles.sea]}>
        <View style={[styles.disc, styles.moon]} />
        <View style={styles.sail} />
        <View style={styles.hull} />
        <View style={styles.wave} />
      </View> : null}
      {motif === 'sun' ? <View style={styles.symbol}>
        <View style={[styles.disc, styles.sun]} />
        <View style={[styles.ring, styles.outerRing]} />
        <View style={[styles.ring, styles.innerRing]} />
        <View style={styles.slash} />
      </View> : null}
      {motif === 'petal' ? <View style={styles.symbol}>
        <View style={[styles.disc, styles.petalDisc]} />
        <View style={[styles.petal, styles.petalLeft]} />
        <View style={[styles.petal, styles.petalRight]} />
        <View style={styles.petalCenter} />
      </View> : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  cover: { width: '100%', overflow: 'hidden', justifyContent: 'center', borderRadius: 12, marginBottom: 10 },
  frame: { ...StyleSheet.absoluteFill, margin: 7, borderRadius: 8, borderWidth: 1, borderColor: '#FFFFFF34' },
  speedLines: { position: 'absolute', left: -18, gap: 11, transform: [{ rotate: '-13deg' }] },
  speedLine: { height: 1, borderRadius: 1, backgroundColor: '#FFFFFF55' },
  symbol: { position: 'absolute', right: 26, width: 116, height: 100, justifyContent: 'center', alignItems: 'center' },
  disc: { position: 'absolute', width: 92, height: 92, borderRadius: 46 },
  sea: { transform: [{ rotate: '-8deg' }] },
  moon: { backgroundColor: '#9DDDE0' },
  sail: { position: 'absolute', top: 18, left: 34, width: 0, height: 0, borderRightWidth: 40, borderRightColor: 'transparent', borderBottomWidth: 45, borderBottomColor: '#173652' },
  hull: { position: 'absolute', top: 64, left: 27, width: 61, height: 13, backgroundColor: '#173652', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  wave: { position: 'absolute', top: 82, width: 107, height: 3, borderRadius: 2, backgroundColor: '#C4F4EF' },
  sun: { backgroundColor: '#FFB47D' },
  ring: { position: 'absolute', borderColor: '#733D50', borderWidth: 3 },
  outerRing: { width: 52, height: 52, borderRadius: 26 },
  innerRing: { width: 33, height: 33, borderRadius: 17 },
  slash: { width: 105, height: 6, backgroundColor: '#FFE3AE', transform: [{ rotate: '-32deg' }], borderRadius: 3 },
  petalDisc: { backgroundColor: '#FFC3D2' },
  petal: { position: 'absolute', top: 29, width: 32, height: 40, backgroundColor: '#A13F68', borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  petalLeft: { left: 35, transform: [{ rotate: '-43deg' }] },
  petalRight: { right: 35, transform: [{ rotate: '43deg' }] },
  petalCenter: { position: 'absolute', top: 51, width: 28, height: 28, backgroundColor: '#A13F68', transform: [{ rotate: '45deg' }] },
});
