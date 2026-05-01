import React from 'react'
import { CreditCard } from 'lucide-react'

const BillingSettings = () => {
    return (

        <div className="bg-white p-8 max-w-5xl">
            {/* Page Header */}
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Billing Settings</h2>

            {/* Current Plan Section */}
            <div className="mb-8 ">
                <p className="text-sm font-medium text-gray-700 mb-3">Current Plan</p>
                <div className="flex bg-[#E5E7EB] justify-between items-center border border-gray-100 rounded-xl p-6 border-groove">
                    <div className=''>
                        <h3 className="text-lg font-bold text-gray-900">Business Pro</h3>
                        <p className="text-sm text-gray-400 mt-0.5">For growing businesses and teams</p>
                    </div>
                    <div className="text-lg font-bold text-gray-900">$49/mo</div>
                </div>
            </div>

            {/* Payment Method Section */}
            <div className="mb-10">
                <p className="text-sm font-medium text-gray-700 mb-3">Payment Method</p>
                <div className="flex justify-between items-center border border-gray-100 rounded-xl p-6 bg-white shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                            <CreditCard size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-900">Visa ending in 4242</p>
                            <p className="text-xs text-gray-400 mt-0.5">Expires 12/2024</p>
                        </div>
                    </div>
                    <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                        Edit
                    </button>
                </div>
            </div>

            {/* Billing History Section */}
            <div>
                <p className="text-sm font-medium text-gray-700 mb-3">Billing History</p>
                <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm bg-white">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="text-xs font-semibold text-gray-400 border-b border-gray-50">
                                <th className="py-4 px-6">Date</th>
                                <th className="py-4 px-6">Amount</th>
                                <th className="py-4 px-6">Status</th>
                                <th className="py-4 px-6"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-sm">
                            <tr>
                                <td className="py-4 px-6 text-gray-700">Oct 1, 2025</td>
                                <td className="py-4 px-6 text-gray-700">$49.00</td>
                                <td className="py-4 px-6">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                                        Paid
                                    </span>
                                </td>
                                <td className="py-4 px-6 text-right">
                                    <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                                        View Receipt
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default BillingSettings
