import '../../../data/datasources/icp_datasource.dart';
import '../../../domain/entity/icp_search_request.dart';
import '../../../domain/entity/icp_search_response.dart';
import '../../../domain/entity/search_status_response.dart';
import '../../../domain/repository/icp_repository.dart';

class ICPRepositoryImpl implements ICPRepository {
  final ICPDataSource dataSource;

  ICPRepositoryImpl(this.dataSource);

  @override
  Future<ICPSearchResponse> startICPSearch(ICPSearchRequest request) async {
    return await dataSource.startICPSearch(request);
  }

  @override
  Future<SearchStatusResponse> getSearchStatus(String requestId) async {
    return await dataSource.getSearchStatus(requestId);
  }
}
