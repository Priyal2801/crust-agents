import '../../../../data/datasources/icp_datasource.dart';
import '../../../../domain/entity/criteria_match.dart';
import '../../../../domain/entity/icp_search_request.dart';
import '../../../../domain/entity/icp_search_response.dart';
import '../../../../domain/entity/lead.dart';
import '../../../../domain/entity/search_status_response.dart';

class ICPMockDataSource implements ICPDataSource {
  final Map<String, SearchStatusResponse> _mockResponses = {};
  int _requestCounter = 0;

  @override
  Future<ICPSearchResponse> startICPSearch(ICPSearchRequest request) async {
    // Simulate API delay
    await Future.delayed(const Duration(milliseconds: 500));

    if (request.category != 'sales') {
      return const ICPSearchResponse(
        requestId: '',
        error: 'Unsupported category. Only "sales" is currently supported.',
      );
    }

    _requestCounter++;
    final requestId =
        'req_${_requestCounter}_${DateTime.now().millisecondsSinceEpoch}';

    // Initialize with CREATING_CRITERIAS state
    _mockResponses[requestId] = const SearchStatusResponse(
      state: SearchState.creatingCriterias,
    );

    // Simulate async processing
    _simulateAsyncProcessing(requestId);

    return ICPSearchResponse(requestId: requestId);
  }

  @override
  Future<SearchStatusResponse> getSearchStatus(String requestId) async {
    // Simulate API delay
    await Future.delayed(const Duration(milliseconds: 200));

    return _mockResponses[requestId] ??
        const SearchStatusResponse(
          state: SearchState.failure,
          error: 'Request not found',
        );
  }

  void _simulateAsyncProcessing(String requestId) {
    // Simulate CREATING_CRITERIAS -> SEARCHING_LEADS -> SUCCESS flow

    // Move to SEARCHING_LEADS after 2 seconds
    Future.delayed(const Duration(seconds: 2), () {
      _mockResponses[requestId] = const SearchStatusResponse(
        state: SearchState.searchingLeads,
        criterias: [
          "Current title Head of Sales or Sales Lead or Director of Sales",
          "Located in United States",
          "Works at companies with fewer than 500 employees",
          "Started current role within the last 6 months"
        ],
      );
    });

    // Move to SUCCESS after 5 seconds
    Future.delayed(const Duration(seconds: 5), () {
      _mockResponses[requestId] = SearchStatusResponse(
        state: SearchState.success,
        criterias: const [
          "Current title Head of Sales or Sales Lead or Director of Sales",
          "Located in United States",
          "Works at companies with fewer than 500 employees",
          "Started current role within the last 6 months"
        ],
        leads: _generateMockLeads(),
      );
    });
  }

  List<Lead> _generateMockLeads() {
    return [
      const Lead(
        name: 'John Smith',
        company: 'TechCorp Inc.',
        jobTitle: 'Chief Technology Officer',
        linkedInUrl: 'https://linkedin.com/in/johnsmith',
        criterionList: [
          CriteriaMatch(name: 'Works in technology industry', match: true),
          CriteriaMatch(
              name: 'Has leadership role (CTO, VP Engineering, etc.)',
              match: true),
          CriteriaMatch(
              name: 'Company size between 100-1000 employees', match: true),
        ],
        description:
            'Experienced CTO with 15+ years in technology. Leads engineering teams at mid-sized tech companies.',
      ),
      const Lead(
        name: 'Sarah Johnson',
        company: 'DataSoft Solutions',
        jobTitle: 'VP of Engineering',
        linkedInUrl: 'https://linkedin.com/in/sarahjohnson',
        criterionList: [
          CriteriaMatch(name: 'Works in technology industry', match: true),
          CriteriaMatch(
              name: 'Has leadership role (CTO, VP Engineering, etc.)',
              match: true),
          CriteriaMatch(
              name: 'Company size between 100-1000 employees', match: true),
        ],
        description:
            'VP of Engineering with strong background in data analytics and team leadership.',
      ),
      const Lead(
        name: 'Michael Chen',
        company: 'InnovateNow',
        jobTitle: 'Engineering Director',
        linkedInUrl: 'https://linkedin.com/in/michaelchen',
        criterionList: [
          CriteriaMatch(name: 'Works in technology industry', match: true),
          CriteriaMatch(
              name: 'Has leadership role (CTO, VP Engineering, etc.)',
              match: true),
          CriteriaMatch(
              name: 'Company size between 100-1000 employees', match: false),
        ],
        description:
            'Engineering Director at a fast-growing startup. Company is smaller than target size but has high growth potential.',
      ),
    ];
  }
}
