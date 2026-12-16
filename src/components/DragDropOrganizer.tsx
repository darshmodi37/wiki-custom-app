import React, { useCallback, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import type { FlatNode } from '../types/wiki';
import { FolderTreeItem } from './FolderTreeItem';
import { extractMoveError, useMoveFolder, useMoveWikiEntry } from '../hooks/useOrganize';

const ROW_HEIGHT = 49;

interface Props {
  nodes: FlatNode[];
}

export function DragDropOrganizer({ nodes }: Props) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dragY = useSharedValue(0);
  const startY = useSharedValue(0);
  const dragIndexRef = useRef<number | null>(null);

  const moveFolder = useMoveFolder();
  const moveEntry = useMoveWikiEntry();

  const commitMove = useCallback(
    (fromIdx: number, toIdx: number) => {
      if (fromIdx === toIdx) return;

      const dragged = nodes[fromIdx];
      // The drop target is the node directly above the insertion point.
      // We use the node at toIdx as the new parent when it's a folder,
      // otherwise use that node's own parentId.
      const targetNode = nodes[toIdx] ?? null;
      const newParentId =
        targetNode?.kind === 'folder' ? targetNode.id : (targetNode?.parentId ?? null);
      const newOrder = toIdx;

      setError(null);

      if (dragged.kind === 'folder') {
        moveFolder.mutate(
          { folderId: dragged.id, payload: { newParentId, displayOrder: newOrder } },
          {
            onError: (err) => {
              const msg = extractMoveError(err);
              setError(msg);
              Alert.alert('Move failed', msg);
            },
          },
        );
      } else {
        const targetFolderId =
          targetNode?.kind === 'folder' ? targetNode.id : (targetNode?.parentId ?? null);
        moveEntry.mutate(
          { entryId: dragged.id, payload: { folderId: targetFolderId, displayOrder: newOrder } },
          {
            onError: (err) => {
              const msg = extractMoveError(err);
              setError(msg);
              Alert.alert('Move failed', msg);
            },
          },
        );
      }
    },
    [nodes, moveFolder, moveEntry],
  );

  const startDrag = useCallback((index: number) => {
    setDragIndex(index);
    setDropIndex(index);
    dragIndexRef.current = index;
  }, []);

  const endDrag = useCallback(() => {
    if (dragIndexRef.current !== null && dropIndex !== null) {
      commitMove(dragIndexRef.current, dropIndex);
    }
    dragIndexRef.current = null;
    setDragIndex(null);
    setDropIndex(null);
    dragY.value = 0;
  }, [commitMove, dropIndex, dragY]);

  const updateDropIndex = useCallback(
    (absoluteY: number, pageY: number) => {
      const relY = absoluteY - pageY;
      const idx = Math.max(0, Math.min(nodes.length - 1, Math.floor(relY / ROW_HEIGHT)));
      setDropIndex(idx);
    },
    [nodes.length],
  );

  const containerRef = useRef<View>(null);
  const containerY = useRef(0);

  const draggedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragY.value }],
  }));

  return (
    <View
      ref={containerRef}
      style={styles.container}
      onLayout={() => {
        containerRef.current?.measure((_x, _y, _w, _h, _px, py) => {
          containerY.current = py;
        });
      }}
    >
      {error ? (
        <Text style={styles.errorBanner}>{error}</Text>
      ) : null}

      <ScrollView scrollEnabled={dragIndex === null}>
        {nodes.map((node, index) => {
          const isBeingDragged = index === dragIndex;
          const isTarget = index === dropIndex && dragIndex !== null && index !== dragIndex;

          const longPressGesture = Gesture.LongPress()
            .minDuration(400)
            .onStart(() => {
              runOnJS(startDrag)(index);
              startY.value = index * ROW_HEIGHT;
            });

          const panGesture = Gesture.Pan()
            .onUpdate((e) => {
              if (dragIndexRef.current === null) return;
              dragY.value = e.translationY;
              runOnJS(updateDropIndex)(e.absoluteY, containerY.current);
            })
            .onEnd(() => {
              dragY.value = withSpring(0);
              runOnJS(endDrag)();
            });

          const composed = Gesture.Simultaneous(longPressGesture, panGesture);

          return (
            <GestureDetector key={node.key} gesture={composed}>
              <Animated.View style={isBeingDragged ? draggedStyle : undefined}>
                <FolderTreeItem
                  node={node}
                  isDropTarget={isTarget}
                  isDragging={isBeingDragged}
                />
              </Animated.View>
            </GestureDetector>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorBanner: {
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#fca5a5',
  },
});
