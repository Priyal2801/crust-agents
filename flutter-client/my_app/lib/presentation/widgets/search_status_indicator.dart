import 'package:flutter/material.dart';

import '../../domain/entity/search_status_response.dart';

class SearchStatusIndicator extends StatelessWidget {
  final SearchState currentState;
  final List<String>? criterias;

  const SearchStatusIndicator({
    super.key,
    required this.currentState,
    this.criterias,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Search Progress',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 16),

            // Progress Steps
            _buildProgressStep(
              context,
              'Creating Criteria',
              'AI is analyzing your requirements and generating search criteria',
              currentState == SearchState.creatingCriterias,
              _isStepCompleted(SearchState.creatingCriterias),
            ),
            const SizedBox(height: 12),

            _buildProgressStep(
              context,
              'Searching Leads',
              'Finding and evaluating potential leads based on criteria',
              currentState == SearchState.searchingLeads,
              _isStepCompleted(SearchState.searchingLeads),
            ),
            const SizedBox(height: 12),

            _buildProgressStep(
              context,
              'Complete',
              'Search completed successfully',
              currentState == SearchState.success,
              _isStepCompleted(SearchState.success),
            ),

            // Show criteria if available
            if (criterias != null && criterias!.isNotEmpty) ...[
              const SizedBox(height: 20),
              const Divider(),
              const SizedBox(height: 16),
              Text(
                'Generated Criteria:',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 8),
              ...criterias!.map((criteria) => Padding(
                    padding: const EdgeInsets.only(bottom: 4.0),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('• ',
                            style: TextStyle(fontWeight: FontWeight.bold)),
                        Expanded(child: Text(criteria)),
                      ],
                    ),
                  )),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildProgressStep(
    BuildContext context,
    String title,
    String description,
    bool isActive,
    bool isCompleted,
  ) {
    return Row(
      children: [
        // Status Icon
        Container(
          width: 24,
          height: 24,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: isCompleted
                ? Theme.of(context).colorScheme.primary
                : isActive
                    ? Theme.of(context).colorScheme.primary.withOpacity(0.2)
                    : Colors.grey.withOpacity(0.2),
          ),
          child: isCompleted
              ? Icon(
                  Icons.check,
                  size: 16,
                  color: Theme.of(context).colorScheme.onPrimary,
                )
              : isActive
                  ? SizedBox(
                      width: 12,
                      height: 12,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        valueColor: AlwaysStoppedAnimation<Color>(
                          Theme.of(context).colorScheme.primary,
                        ),
                      ),
                    )
                  : null,
        ),
        const SizedBox(width: 12),

        // Step Content
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: Theme.of(context).textTheme.titleSmall?.copyWith(
                      fontWeight: isActive || isCompleted
                          ? FontWeight.w600
                          : FontWeight.w400,
                      color: isActive || isCompleted
                          ? Theme.of(context).colorScheme.onBackground
                          : Theme.of(context)
                              .colorScheme
                              .onBackground
                              .withOpacity(0.6),
                    ),
              ),
              Text(
                description,
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: isActive || isCompleted
                          ? Theme.of(context)
                              .colorScheme
                              .onBackground
                              .withOpacity(0.8)
                          : Theme.of(context)
                              .colorScheme
                              .onBackground
                              .withOpacity(0.5),
                    ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  bool _isStepCompleted(SearchState step) {
    switch (step) {
      case SearchState.creatingCriterias:
        return currentState == SearchState.searchingLeads ||
            currentState == SearchState.success;
      case SearchState.searchingLeads:
        return currentState == SearchState.success;
      case SearchState.success:
        return currentState == SearchState.success;
      case SearchState.failure:
        return false;
    }
  }
}
