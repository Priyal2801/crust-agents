import 'package:get_it/get_it.dart';
import 'package:http/http.dart' as http;

import '../data/datasources/icp_datasource.dart';
import '../domain/repository/icp_repository.dart';
import '../domain/usecase/get_search_status_usecase.dart';
import '../domain/usecase/start_icp_search_usecase.dart';
import '../implementation/data/datasource/mock/icp_mock_datasource.dart';
import '../implementation/domain/repository/icp_repository_impl.dart';

final GetIt getIt = GetIt.instance;

Future<void> configureDependencies() async {
  // External dependencies
  getIt.registerLazySingleton<http.Client>(() => http.Client());

  // Data sources
  getIt.registerLazySingleton<ICPDataSource>(
    () => ICPMockDataSource(), // Use mock for development
    // () => ICPRemoteDataSource(
    //   client: getIt<http.Client>(),
    //   baseUrl: 'https://your-api-base-url.com', // Replace with actual URL
    // ),
  );

  // Repositories
  getIt.registerLazySingleton<ICPRepository>(
    () => ICPRepositoryImpl(getIt<ICPDataSource>()),
  );

  // Use cases
  getIt.registerLazySingleton<StartICPSearchUseCase>(
    () => StartICPSearchUseCase(getIt<ICPRepository>()),
  );

  getIt.registerLazySingleton<GetSearchStatusUseCase>(
    () => GetSearchStatusUseCase(getIt<ICPRepository>()),
  );
}

/// Validates that all required dependencies are registered
void validateDependencies() {
  try {
    getIt<ICPDataSource>();
    getIt<ICPRepository>();
    getIt<StartICPSearchUseCase>();
    getIt<GetSearchStatusUseCase>();
    print('✅ All dependencies are properly registered');
  } catch (e) {
    print('❌ Dependency injection validation failed: $e');
    rethrow;
  }
}
