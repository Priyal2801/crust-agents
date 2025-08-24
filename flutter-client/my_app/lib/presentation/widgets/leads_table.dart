import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../domain/entity/criteria_match.dart';
import '../../domain/entity/lead.dart';

class LeadsTable extends StatelessWidget {
  final List<Lead> leads;
  final List<String> criterias;

  const LeadsTable({
    super.key,
    required this.leads,
    required this.criterias,
  });

  @override
  Widget build(BuildContext context) {
    if (leads.isEmpty) {
      return const Center(
        child: Text(
          'No leads found',
          style: TextStyle(fontSize: 16, color: Colors.grey),
        ),
      );
    }

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            Expanded(
              child: SingleChildScrollView(
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: DataTable(
                    columns: [
                      const DataColumn(
                        label: Text(
                          'Name',
                          style: TextStyle(fontWeight: FontWeight.bold),
                        ),
                      ),
                      const DataColumn(
                        label: Text(
                          'Company',
                          style: TextStyle(fontWeight: FontWeight.bold),
                        ),
                      ),
                      const DataColumn(
                        label: Text(
                          'Job Title',
                          style: TextStyle(fontWeight: FontWeight.bold),
                        ),
                      ),
                      const DataColumn(
                        label: Text(
                          'LinkedIn',
                          style: TextStyle(fontWeight: FontWeight.bold),
                        ),
                      ),
                      ...criterias.map((criteria) => DataColumn(
                            label: SizedBox(
                              width: 120,
                              child: Text(
                                _truncateText(criteria, 15),
                                style: const TextStyle(
                                    fontWeight: FontWeight.bold),
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          )),
                      const DataColumn(
                        label: Text(
                          'Details',
                          style: TextStyle(fontWeight: FontWeight.bold),
                        ),
                      ),
                    ],
                    rows: leads
                        .map((lead) => _buildLeadRow(context, lead))
                        .toList(),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  DataRow _buildLeadRow(BuildContext context, Lead lead) {
    return DataRow(
      cells: [
        DataCell(Text(lead.name)),
        DataCell(Text(lead.company)),
        DataCell(Text(lead.jobTitle)),
        DataCell(
          InkWell(
            onTap: () => _launchUrl(lead.linkedInUrl),
            child: const Text(
              'View Profile',
              style: TextStyle(
                color: Colors.blue,
                decoration: TextDecoration.underline,
              ),
            ),
          ),
        ),
        ...criterias.map((criteria) {
          final match = lead.criterionList.firstWhere(
            (c) => c.name == criteria,
            orElse: () => const CriteriaMatch(name: '', match: false),
          );
          return DataCell(
            Tooltip(
              message: criteria,
              child: match.match
                  ? const Icon(Icons.check_circle,
                      color: Colors.green, size: 20)
                  : const Icon(Icons.cancel, color: Colors.red, size: 20),
            ),
          );
        }),
        DataCell(
          IconButton(
            icon: const Icon(Icons.info_outline),
            onPressed: () => _showLeadDetails(context, lead),
            tooltip: 'View Details',
          ),
        ),
      ],
    );
  }

  void _showLeadDetails(BuildContext context, Lead lead) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: Text(lead.name),
          content: SizedBox(
            width: double.maxFinite,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildDetailRow('Company', lead.company),
                _buildDetailRow('Job Title', lead.jobTitle),
                _buildDetailRow('LinkedIn', lead.linkedInUrl, isLink: true),
                const SizedBox(height: 16),
                const Text(
                  'Criteria Analysis:',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                ),
                const SizedBox(height: 8),
                ...lead.criterionList.map((criteria) => Padding(
                      padding: const EdgeInsets.only(bottom: 4.0),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(
                            criteria.match ? Icons.check_circle : Icons.cancel,
                            color: criteria.match ? Colors.green : Colors.red,
                            size: 16,
                          ),
                          const SizedBox(width: 8),
                          Expanded(child: Text(criteria.name)),
                        ],
                      ),
                    )),
                const SizedBox(height: 16),
                const Text(
                  'Analysis:',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                ),
                const SizedBox(height: 8),
                Text(lead.description),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(context).pop(),
              child: const Text('Close'),
            ),
            if (lead.linkedInUrl.isNotEmpty)
              ElevatedButton(
                onPressed: () => _launchUrl(lead.linkedInUrl),
                child: const Text('View LinkedIn'),
              ),
          ],
        );
      },
    );
  }

  Widget _buildDetailRow(String label, String value, {bool isLink = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 80,
            child: Text(
              '$label:',
              style: const TextStyle(fontWeight: FontWeight.w500),
            ),
          ),
          Expanded(
            child: isLink
                ? InkWell(
                    onTap: () => _launchUrl(value),
                    child: Text(
                      value,
                      style: const TextStyle(
                        color: Colors.blue,
                        decoration: TextDecoration.underline,
                      ),
                    ),
                  )
                : Text(value),
          ),
        ],
      ),
    );
  }

  String _truncateText(String text, int maxLength) {
    return text.length <= maxLength
        ? text
        : '${text.substring(0, maxLength)}...';
  }

  Future<void> _launchUrl(String url) async {
    final uri = Uri.parse(url);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }
}
