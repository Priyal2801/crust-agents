import 'dart:convert';
import 'package:http/http.dart' as http;
import '../../../../data/datasources/icp_datasource.dart';
import '../../../../domain/entity/icp_search_request.dart';
import '../../../../domain/entity/icp_search_response.dart';
import '../../../../domain/entity/search_status_response.dart';
import '../../mapper/icp_mapper.dart';

class ICPRemoteDataSource implements ICPDataSource {
  final http.Client client;
  final String baseUrl;

  ICPRemoteDataSource({
    required this.client,
    required this.baseUrl,
  });

  @override
  Future<ICPSearchResponse> startICPSearch(ICPSearchRequest request) async {
    try {
      final response = await client.post(
        Uri.parse('$baseUrl/api/icp-search'),
        headers: {
          'Content-Type': 'application/json',
        },
        body: json.encode(request.toJson()),
      );

      if (response.statusCode == 200) {
        final jsonData = json.decode(response.body);
        return ICPMapper.fromJsonToICPSearchResponse(jsonData);
      } else {
        throw Exception('Failed to start ICP search: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Network error: $e');
    }
  }

  @override
  Future<SearchStatusResponse> getSearchStatus(String requestId) async {
    try {
      final response = await client.get(
        Uri.parse('$baseUrl/api/icp-search/status/$requestId'),
        headers: {
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final jsonData = json.decode(response.body);
        return ICPMapper.fromJsonToSearchStatusResponse(jsonData);
      } else {
        throw Exception('Failed to get search status: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Network error: $e');
    }
  }
}
