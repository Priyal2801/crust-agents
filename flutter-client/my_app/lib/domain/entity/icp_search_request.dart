import 'package:equatable/equatable.dart';

class ICPSearchRequest extends Equatable {
  final String searchText;
  final String? document;
  final String category;

  const ICPSearchRequest({
    required this.searchText,
    this.document,
    required this.category,
  });

  @override
  List<Object?> get props => [searchText, document, category];

  Map<String, dynamic> toJson() {
    return {
      'searchText': searchText,
      if (document != null) 'document': document,
      'category': category,
    };
  }

  @override
  String toString() =>
      'ICPSearchRequest(searchText: $searchText, category: $category)';
}
