import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

// Original ocean artwork drawn in code, so no image file is needed.
export default function OceanArt() {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 402 874" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#EEF2F4" />
          <Stop offset="1" stopColor="#A9C3D2" />
        </LinearGradient>
        <LinearGradient id="wave" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#9FD8D2" />
          <Stop offset="0.35" stopColor="#3E9A9A" />
          <Stop offset="1" stopColor="#1F5566" />
        </LinearGradient>
        <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#5E8390" />
          <Stop offset="0.3" stopColor="#1F4658" />
          <Stop offset="1" stopColor="#06202F" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="402" height="874" fill="url(#sky)" />
      <Circle cx="112" cy="178" r="17" fill="#FFFFFF" opacity="0.45" />
      <Path d="M0 318 C60 312 110 300 160 262 C200 232 240 196 290 188 C335 181 372 204 402 216 L402 480 L0 480 Z" fill="url(#wave)" />
      <Path d="M112 296 C160 270 196 222 248 196 C282 180 330 176 372 200 C336 196 318 204 300 218 C286 204 262 208 246 224 C232 218 214 232 204 250 C188 248 164 272 112 296 Z" fill="#FFFFFF" opacity="0.92" />
      <Path d="M150 330 C200 300 240 250 300 232" stroke="#BFE9E2" strokeWidth="2" fill="none" opacity="0.6" />
      <Path d="M190 350 C250 322 300 270 380 250" stroke="#BFE9E2" strokeWidth="2" fill="none" opacity="0.45" />
      <Path d="M0 380 C70 352 150 372 220 356 C290 340 350 352 402 336 L402 874 L0 874 Z" fill="url(#sea)" />
    </Svg>
  );
}
