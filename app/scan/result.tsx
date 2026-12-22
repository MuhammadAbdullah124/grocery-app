import { Pressable, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/services/api';
import { ApiRequestError } from '@/types';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  ProductScannerResultFound,
  ProductScannerResultNotFound,
} from '@/components/product/ProductScannerResult';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';

export default function ScanResultScreen() {
  const params = useLocalSearchParams<{ barcode?: string }>();
  const barcode = typeof params.barcode === 'string' ? params.barcode : '';
  const router = useRouter();
  const userId = useAuthStore((state) => state.user?.id);
  const addItem = useCartStore((state) => state.addItem);

  const productQuery = useQuery({
    queryKey: ['product', 'barcode', userId, barcode],
    queryFn: () => productsApi.getProductByBarcode(barcode),
    enabled: !!barcode,
    refetchOnMount: 'always',
    networkMode: 'always',
  });

  const handleAddToCart = (quantity: number) => {
    if (!productQuery.data) return;
    addItem(productQuery.data, quantity);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      <View className="flex-row justify-end px-5 pt-2">
        <Pressable
          onPress={() => router.dismissAll()}
          hitSlop={10}
          className="h-9 w-9 items-center justify-center rounded-full bg-gray-100"
          accessibilityRole="button"
          accessibilityLabel="Cancel scanning"
        >
          <Ionicons name="close" size={20} color="#111827" />
        </Pressable>
      </View>

      {productQuery.isFetching ? (
        <View className="items-center px-5 pt-4">
          <Skeleton width={112} height={112} radius={20} />
          <Skeleton width={160} height={18} radius={6} className="mt-4" />
          <Skeleton width={100} height={14} radius={6} className="mt-2" />
        </View>
      ) : productQuery.isError || !barcode ? (
        <ErrorState
          title={barcode ? 'Could not look up barcode' : 'No barcode received'}
          description={
            productQuery.error instanceof ApiRequestError && productQuery.error.code === 'NETWORK_ERROR'
              ? productQuery.error.message
              : undefined
          }
          actionLabel={barcode ? 'Retry lookup' : 'Scan again'}
          onAction={barcode ? () => void productQuery.refetch() : () => router.back()}
        />
      ) : productQuery.data ? (
        <ProductScannerResultFound
          product={productQuery.data}
          onAddToCart={handleAddToCart}
          onScanAnother={() => router.back()}
        />
      ) : (
        <ProductScannerResultNotFound
          barcode={barcode}
          onTryAgain={() => router.back()}
          onSearchManually={() => router.dismissTo('/(tabs)/search')}
        />
      )}
    </SafeAreaView>
  );
}
