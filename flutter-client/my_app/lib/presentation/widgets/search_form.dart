import 'package:flutter/material.dart';

import '../../domain/entity/icp_search_request.dart';

class SearchForm extends StatefulWidget {
  final Function(ICPSearchRequest) onSubmit;

  const SearchForm({
    super.key,
    required this.onSubmit,
  });

  @override
  State<SearchForm> createState() => _SearchFormState();
}

class _SearchFormState extends State<SearchForm> {
  final _formKey = GlobalKey<FormState>();
  final _searchTextController = TextEditingController();
  final _documentController = TextEditingController();
  String _selectedCategory = 'sales';

  @override
  void dispose() {
    _searchTextController.dispose();
    _documentController.dispose();
    super.dispose();
  }

  void _handleSubmit() {
    if (_formKey.currentState!.validate()) {
      final request = ICPSearchRequest(
        searchText: _searchTextController.text.trim(),
        document: _documentController.text.trim().isEmpty
            ? null
            : _documentController.text.trim(),
        category: _selectedCategory,
      );
      widget.onSubmit(request);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Search Criteria',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 24),

              // Search Text Field
              TextFormField(
                controller: _searchTextController,
                decoration: const InputDecoration(
                  labelText: 'Search Text *',
                  hintText: 'Describe your ideal customer profile...',
                  helperText: 'Minimum 10 characters required',
                ),
                maxLines: 3,
                validator: (value) {
                  if (value == null || value.trim().isEmpty) {
                    return 'Search text is required';
                  }
                  if (value.trim().length < 10) {
                    return 'Search text must be at least 10 characters';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 20),

              // Document Field
              TextFormField(
                controller: _documentController,
                decoration: const InputDecoration(
                  labelText: 'Additional Context (Optional)',
                  hintText:
                      'Add any relevant documents or additional context...',
                  helperText:
                      'Optional: Provide additional context to improve search results',
                ),
                maxLines: 4,
              ),
              const SizedBox(height: 20),

              // Category Dropdown
              DropdownButtonFormField<String>(
                value: _selectedCategory,
                decoration: const InputDecoration(
                  labelText: 'Category *',
                  helperText: 'Select the search category',
                ),
                items: const [
                  DropdownMenuItem(
                    value: 'sales',
                    child: Text('Sales'),
                  ),
                ],
                onChanged: (value) {
                  if (value != null) {
                    setState(() {
                      _selectedCategory = value;
                    });
                  }
                },
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Category is required';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 32),

              // Submit Button
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _handleSubmit,
                  child: const Padding(
                    padding: EdgeInsets.symmetric(vertical: 16.0),
                    child: Text(
                      'Start Search',
                      style: TextStyle(fontSize: 16),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
