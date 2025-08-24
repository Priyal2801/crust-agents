import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../../di/injection.dart';
import '../../../domain/entity/search_status_response.dart';
import '../../../domain/usecase/get_search_status_usecase.dart';
import '../../../domain/usecase/start_icp_search_usecase.dart';
import '../../widgets/leads_table.dart';
import '../../widgets/search_form.dart';
import '../../widgets/search_status_indicator.dart';
import 'icp_search_bloc.dart';
import 'icp_search_bloc_event.dart';
import 'icp_search_bloc_state.dart';

class ICPSearchScreen extends StatelessWidget {
  const ICPSearchScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (context) => ICPSearchBloc(
        startICPSearchUseCase: getIt<StartICPSearchUseCase>(),
        getSearchStatusUseCase: getIt<GetSearchStatusUseCase>(),
      ),
      child: const ICPSearchView(),
    );
  }
}

class ICPSearchView extends StatelessWidget {
  const ICPSearchView({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('ICP Search'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            Text(
              'AI-Powered ICP Search',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 8),
            Text(
              'Find your ideal customer profiles using AI-driven criteria matching',
              style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                    color: Theme.of(context)
                        .colorScheme
                        .onBackground
                        .withOpacity(0.7),
                  ),
            ),
            const SizedBox(height: 32),

            // Search Form
            SearchForm(
              onSubmit: (request) {
                context.read<ICPSearchBloc>().add(StartSearch(request));
              },
            ),

            const SizedBox(height: 32),

            // Results Section
            BlocBuilder<ICPSearchBloc, ICPSearchState>(
              builder: (context, state) {
                if (state is ICPSearchInitial) {
                  return const Center(
                    child: Text(
                      'Enter your search criteria above to begin',
                      style: TextStyle(fontSize: 16, color: Colors.grey),
                    ),
                  );
                }

                if (state is ICPSearchLoading) {
                  return const Center(
                    child: CircularProgressIndicator(),
                  );
                }

                if (state is ICPSearchInProgress) {
                  return Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      SearchStatusIndicator(
                        currentState: state.currentState,
                        criterias: state.criterias,
                      ),
                      const SizedBox(height: 24),
                      if (state.currentState == SearchState.searchingLeads)
                        const Center(
                          child: CircularProgressIndicator(),
                        ),
                    ],
                  );
                }

                if (state is ICPSearchSuccess) {
                  return Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      SearchStatusIndicator(
                        currentState: SearchState.success,
                        criterias: state.criterias,
                      ),
                      const SizedBox(height: 24),
                      Text(
                        'Search Results (${state.leads.length} leads found)',
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const SizedBox(height: 16),
                      SizedBox(
                        height: 400, // Fixed height for the table
                        child: LeadsTable(
                          leads: state.leads,
                          criterias: state.criterias,
                        ),
                      ),
                      const SizedBox(height: 16),
                      Row(
                        children: [
                          ElevatedButton(
                            onPressed: () {
                              context
                                  .read<ICPSearchBloc>()
                                  .add(const ResetSearch());
                            },
                            child: const Text('New Search'),
                          ),
                        ],
                      ),
                    ],
                  );
                }

                if (state is ICPSearchError) {
                  return Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Card(
                        color: Theme.of(context).colorScheme.errorContainer,
                        child: Padding(
                          padding: const EdgeInsets.all(16.0),
                          child: Row(
                            children: [
                              Icon(
                                Icons.error_outline,
                                color: Theme.of(context).colorScheme.error,
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Text(
                                  'Error: ${state.message}',
                                  style: TextStyle(
                                    color: Theme.of(context).colorScheme.error,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: () {
                          context
                              .read<ICPSearchBloc>()
                              .add(const ResetSearch());
                        },
                        child: const Text('Try Again'),
                      ),
                    ],
                  );
                }

                return const SizedBox.shrink();
              },
            ),
          ],
        ),
      ),
    );
  }
}
