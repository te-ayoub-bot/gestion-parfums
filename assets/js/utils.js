window.App = window.App || {};

window.App.renderTable = (headers, rows, actions = true) => {
    const headerHtml = headers.map(h => `<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">${h}</th>`).join('');

    const rowsHtml = rows.map(row => {
        const cells = row.data.map(cell => `<td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${cell}</td>`).join('');
        const actionCell = actions ? `
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button class="text-indigo-600 hover:text-indigo-900 mr-3 btn-edit" data-id="${row.id}"><i class="fas fa-edit"></i> Edit</button>
                <button class="text-red-600 hover:text-red-900 btn-delete" data-id="${row.id}"><i class="fas fa-trash"></i> Delete</button>
            </td>` : '';
        return `<tr>${cells}${actionCell}</tr>`;
    }).join('');

    return `
        <div class="bg-white shadow overflow-hidden sm:rounded-lg">
            <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                    <tr>${headerHtml}${actions ? '<th class="relative px-6 py-3"><span class="sr-only">Actions</span></th>' : ''}</tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${rowsHtml}
                </tbody>
            </table>
        </div>
    `;
};
