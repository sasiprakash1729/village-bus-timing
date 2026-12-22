const DEFAULT_BUS_DATA = {
  last_updated: "2026-12-21 (built-in fallback)",
  routes: [
    {
      route_id: "sipcot-poonamallee-0450",
      bus_number: "Local",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "SIPCOT", time_24h: "04:50" },
        { stop_name: "Poonamallee", time_24h: "05:20" }
      ],
      notes: "Arrival at Poonamallee is estimated."
    },
    {
      route_id: "sipcot-poonamallee-0500",
      bus_number: "Local",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "SIPCOT", time_24h: "05:00" },
        { stop_name: "Poonamallee", time_24h: "05:30" }
      ],
      notes: "Arrival at Poonamallee is estimated."
    },
    {
      route_id: "kcbt-poonamallee-0310",
      bus_number: "Local",
      operator: "Govt",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "KCBT", time_24h: "03:10" },
        { stop_name: "Poonamallee", time_24h: "08:10" }
      ],
      notes: "Arrival at Poonamallee is placeholder."
    },
    {
      route_id: "kcbt-poonamallee-0520-ac",
      bus_number: "Local",
      operator: "Govt",
      service_type: "AC",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "KCBT", time_24h: "05:20" },
        { stop_name: "Poonamallee", time_24h: "06:55" }
      ],
      notes: "Note: 5.40am start / 6.55am end reported."
    },
    {
      route_id: "veeraganur-athur-1530",
      bus_number: "Local",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "15:30" },
        { stop_name: "Athur", time_24h: "16:00" }
      ]
    },
    {
      route_id: "veeraganur-athur-1535",
      bus_number: "Local",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "15:35" },
        { stop_name: "Athur", time_24h: "16:05" }
      ]
    },
    {
      route_id: "veeraganur-athur-1540",
      bus_number: "Local",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "15:40" },
        { stop_name: "Athur", time_24h: "16:10" }
      ]
    },
    {
      route_id: "veeraganur-athur-1544-a",
      bus_number: "Local-A",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "15:44" },
        { stop_name: "Athur", time_24h: "16:14" }
      ],
      notes: "1 of 2 buses at 3:44 PM."
    },
    {
      route_id: "veeraganur-athur-1544-b",
      bus_number: "Local-B",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "15:44" },
        { stop_name: "Athur", time_24h: "16:14" }
      ],
      notes: "2 of 2 buses at 3:44 PM."
    },
    {
      route_id: "veeraganur-athur-2255",
      bus_number: "Local",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "22:55" },
        { stop_name: "Athur", time_24h: "23:25" }
      ]
    },
    {
      route_id: "veeraganur-salem-2255",
      bus_number: "Local",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "22:55" },
        { stop_name: "Salem", time_24h: "00:15" }
      ]
    },
    {
      route_id: "veeraganur-chennai-thu-2257",
      bus_number: "Private",
      operator: "Private",
      service_type: "Private",
      days_of_week: ["thu"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "22:57" },
        { stop_name: "Chennai", time_24h: "05:00" }
      ],
      notes: "Operates on Thursday."
    },
    {
      route_id: "veeraganur-perambalur-1548-pvt",
      bus_number: "Private",
      operator: "Private",
      service_type: "Private",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "15:48" },
        { stop_name: "Perambalur", time_24h: "16:35" }
      ]
    },
    {
      route_id: "veeraganur-perambalur-2315",
      bus_number: "Local",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "23:15" },
        { stop_name: "Perambalur", time_24h: "00:05" }
      ]
    },
    {
      route_id: "veeraganur-poolambadi-2250",
      bus_number: "Local",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Veeraganur", time_24h: "22:50" },
        { stop_name: "Poolambadi", time_24h: "23:30" }
      ]
    },
    {
      route_id: "vepanthatai-veeraganur-1730",
      bus_number: "Local",
      operator: "Govt / Local",
      service_type: "Ordinary",
      days_of_week: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      stops: [
        { stop_name: "Vepanthatai", time_24h: "17:30" },
        { stop_name: "Veeraganur", time_24h: "18:15" }
      ]
    }    
  ]
};