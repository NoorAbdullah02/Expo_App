import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
    Animated,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

// ─── Tab Config ───────────────────────────────────────────────────────────────
const TAB_CONFIG: Record<string, { label: string; icon: string; activeIcon: string }> = {
    index: { label: 'Home', icon: '○', activeIcon: '⌂' },
    search: { label: 'Search', icon: '⌕', activeIcon: '⌕' },
    saved: { label: 'Saved', icon: '♡', activeIcon: '♥' },
    profile: { label: 'Profile', icon: '◎', activeIcon: '◉' },
};

// ─── Animated Tab Item ────────────────────────────────────────────────────────
function TabItem({
    route,
    isFocused,
    onPress,
}: {
    route: any;
    isFocused: boolean;
    onPress: () => void;
}) {
    const config = TAB_CONFIG[route.name] ?? { label: route.name, icon: '•', activeIcon: '•' };

    const scale = useRef(new Animated.Value(1)).current;
    const labelWidth = useRef(new Animated.Value(isFocused ? 1 : 0)).current;
    const opacity = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(scale, {
                toValue: isFocused ? 1.05 : 1,
                useNativeDriver: true,
                tension: 180,
                friction: 12,
            }),
            Animated.timing(labelWidth, {
                toValue: isFocused ? 1 : 0,
                duration: 220,
                useNativeDriver: false,
            }),
            Animated.timing(opacity, {
                toValue: isFocused ? 1 : 0,
                duration: 180,
                useNativeDriver: false,
            }),
        ]).start();
    }, [isFocused]);

    const maxLabelWidth = labelWidth.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 64],
    });

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.8}
            style={styles.tabTouchable}
        >
            <Animated.View
                style={[
                    styles.tabPill,
                    isFocused && styles.tabPillActive,
                    { transform: [{ scale }] },
                ]}
            >
                {/* Gloss highlight inside active pill */}
                {isFocused && <View style={styles.pillGloss} />}

                <Text style={[styles.tabIcon, isFocused && styles.tabIconActive]}>
                    {isFocused ? config.activeIcon : config.icon}
                </Text>

                <Animated.View style={{ maxWidth: maxLabelWidth, overflow: 'hidden' }}>
                    <Animated.Text
                        style={[styles.tabLabel, { opacity }]}
                        numberOfLines={1}
                    >
                        {config.label}
                    </Animated.Text>
                </Animated.View>
            </Animated.View>
        </TouchableOpacity>
    );
}

// ─── Custom Tab Bar ───────────────────────────────────────────────────────────
function CustomTabBar({ state, descriptors, navigation }: any) {
    return (
        <View style={styles.outerContainer} pointerEvents="box-none">
            {/* Soft ambient glow behind the pill */}
            <View style={styles.glowBehind} />

            <View style={styles.pillContainer}>
                <BlurView intensity={80} tint="light" style={styles.blurView}>
                    {/* Frosted inner tint */}
                    <View style={styles.frostedInner}>
                        <View style={styles.tabRow}>
                            {state.routes.map((route: any, index: number) => {
                                const isFocused = state.index === index;

                                const onPress = () => {
                                    const event = navigation.emit({
                                        type: 'tabPress',
                                        target: route.key,
                                        canPreventDefault: true,
                                    });
                                    if (!isFocused && !event.defaultPrevented) {
                                        navigation.navigate(route.name);
                                    }
                                };

                                return (
                                    <TabItem
                                        key={route.key}
                                        route={route}
                                        isFocused={isFocused}
                                        onPress={onPress}
                                    />
                                );
                            })}
                        </View>
                    </View>
                </BlurView>
            </View>
        </View>
    );
}

// ─── Layout ───────────────────────────────────────────────────────────────────
export default function TabLayout() {
    return (
        <Tabs
            tabBar={(props) => <CustomTabBar {...props} />}
            screenOptions={{ headerShown: false }}
        >
            <Tabs.Screen name="index" />
            <Tabs.Screen name="search" />
            <Tabs.Screen name="saved" />
            <Tabs.Screen name="profile" />
        </Tabs>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const PILL_RADIUS = 40;
const BOTTOM_OFFSET = Platform.OS === 'ios' ? 36 : 24;

const styles = StyleSheet.create({
    outerContainer: {
        position: 'absolute',
        bottom: BOTTOM_OFFSET,
        left: 0,
        right: 0,
        alignItems: 'center',
    },

    // Ambient glow diffused behind the bar
    glowBehind: {
        position: 'absolute',
        bottom: -10,
        width: 280,
        height: 60,
        borderRadius: 40,
        backgroundColor: 'rgba(99, 102, 241, 0.18)',
        // iOS blur-like glow
        shadowColor: '#6366F1',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.45,
        shadowRadius: 28,
    },

    pillContainer: {
        borderRadius: PILL_RADIUS,
        overflow: 'hidden',
        // Outer border
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.55)',
        // Drop shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.13,
        shadowRadius: 20,
        elevation: 12,
    },

    blurView: {
        borderRadius: PILL_RADIUS,
    },

    frostedInner: {
        backgroundColor: 'rgba(255,255,255,0.28)',
        borderRadius: PILL_RADIUS,
        paddingHorizontal: 6,
        paddingVertical: 6,
    },

    tabRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },

    // ── Each tab ──
    tabTouchable: {
        borderRadius: 32,
    },

    tabPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 32,
        gap: 6,
        position: 'relative',
        overflow: 'hidden',
    },

    tabPillActive: {
        backgroundColor: '#FFFFFF',
        // Inner shadow effect on iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 3,
    },

    // Subtle gloss highlight at top of active pill
    pillGloss: {
        position: 'absolute',
        top: 0,
        left: 8,
        right: 8,
        height: 1,
        borderRadius: 1,
        backgroundColor: 'rgba(255,255,255,0.9)',
    },

    tabIcon: {
        fontSize: 17,
        color: 'rgba(80,80,100,0.55)',
        lineHeight: 20,
    },

    tabIconActive: {
        color: '#4F46E5',  // indigo
    },

    tabLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E1B4B',
        letterSpacing: -0.2,
        paddingRight: 2,
    },
});