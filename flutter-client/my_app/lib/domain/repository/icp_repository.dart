import '../entity/icp_search_request.dart';
import '../entity/icp_search_response.dart';
import '../entity/search_status_response.dart';

abstract class ICPRepository {
  Future<ICPSearchResponse> startICPSearch(ICPSearchRequest request);
  Future<SearchStatusResponse> getSearchStatus(String requestId);
}
