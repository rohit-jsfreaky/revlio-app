import { forwardRef, useMemo } from 'react';
import { Text, View } from 'react-native';
import { BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { Button } from 'react-native-paper';

export type ActionSheetHandle = BottomSheetModal;

type ActionSheetProps = {
  onCreateProject: () => void;
  onRequestReview: () => void;
};

export const ActionSheet = forwardRef<ActionSheetHandle, ActionSheetProps>(
  ({ onCreateProject, onRequestReview }, ref) => {
    const snapPoints = useMemo(() => ['35%'], []);

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        backdropComponent={(props) => (
          <BottomSheetBackdrop {...props} opacity={0.3} appearsOnIndex={0} disappearsOnIndex={-1} />
        )}>
        <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
          <Text style={{ fontSize: 18, fontWeight: '600' }}>Create</Text>
          <Text style={{ marginTop: 4, color: '#64748b' }}>Choose what you want to do next.</Text>

          <View style={{ marginTop: 16, gap: 12 }}>
            <Button mode="contained" onPress={onCreateProject}>
              New project submission
            </Button>
            <Button mode="outlined" onPress={onRequestReview}>
              Request a review
            </Button>
          </View>
        </View>
      </BottomSheetModal>
    );
  }
);

ActionSheet.displayName = 'ActionSheet';
