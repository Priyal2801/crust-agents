import '../../domain/entity/icp_search_request.dart';
import '../../domain/entity/icp_search_response.dart';
import '../../domain/entity/search_status_response.dart';

abstract class ICPDataSource {
  Future<ICPSearchResponse> startICPSearch(ICPSearchRequest request);
  Future<SearchStatusResponse> getSearchStatus(String requestId);
}
