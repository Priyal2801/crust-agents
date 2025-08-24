import '../../../domain/entity/criteria_match.dart';
import '../../../domain/entity/icp_search_response.dart';
import '../../../domain/entity/lead.dart';
import '../../../domain/entity/search_status_response.dart';

class ICPMapper {
  static ICPSearchResponse fromJsonToICPSearchResponse(
      Map<String, dynamic> json) {
    return ICPSearchResponse(
      requestId: json['requestId'] as String,
      error: json['error'] as String?,
    );
  }

  static SearchStatusResponse fromJsonToSearchStatusResponse(
      Map<String, dynamic> json) {
    SearchState state = _parseSearchState(json['state'] as String);

    List<String>? criterias;
    if (json['criterias'] != null) {
      criterias = List<String>.from(json['criterias'] as List);
    }

    List<Lead>? leads;
    if (json['leads'] != null) {
      leads = (json['leads'] as List)
          .map((leadJson) =>
              _parseLeadFromJson(leadJson as Map<String, dynamic>))
          .toList();
    }

    return SearchStatusResponse(
      state: state,
      criterias: criterias,
      leads: leads,
      error: json['error'] as String?,
    );
  }

  static SearchState _parseSearchState(String stateString) {
    switch (stateString.toUpperCase()) {
      case 'CREATING_CRITERIAS':
        return SearchState.creatingCriterias;
      case 'SEARCHING_LEADS':
        return SearchState.searchingLeads;
      case 'SUCCESS':
        return SearchState.success;
      case 'FAILURE':
        return SearchState.failure;
      default:
        throw ArgumentError('Unknown search state: $stateString');
    }
  }

  static Lead _parseLeadFromJson(Map<String, dynamic> json) {
    List<CriteriaMatch> criterionList = [];
    if (json['criterionList'] != null) {
      criterionList = (json['criterionList'] as List)
          .map((criteriaJson) =>
              _parseCriteriaMatchFromJson(criteriaJson as Map<String, dynamic>))
          .toList();
    }

    return Lead(
      name: json['name'] as String,
      company: json['company'] as String,
      jobTitle: json['jobTitle'] as String,
      linkedInUrl: json['linkedInUrl'] as String,
      criterionList: criterionList,
      description: json['description'] as String,
    );
  }

  static CriteriaMatch _parseCriteriaMatchFromJson(Map<String, dynamic> json) {
    return CriteriaMatch(
      name: json['name'] as String,
      match: json['match'] as bool,
    );
  }
}
