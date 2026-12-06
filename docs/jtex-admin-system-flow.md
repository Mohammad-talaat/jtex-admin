# JTEX admin dashboard — system flow

This document is the source of truth for the JTEX admin dashboard. JTEX is a B2B transportation company. Client companies ask JTEX to move their guests. JTEX staff review each request, prepare a quotation, and then follow the vehicles on the approved booking.

This repository builds the admin dashboard only. The client web app, the client mobile app, and the driver app sit outside it. They appear here as the people and events on the other side of a step.

A later document will describe how the admin screens look and the fake data used to build them. This document stops at the journey, the records, the statuses, and who can do what.

## Actors

| Actor | Where they act | Role in this flow |
| --- | --- | --- |
| Client company user | Client web or mobile app | Submits a request, updates it when asked, and approves or rejects the quotation |
| Guest | Not a user | The passenger named on the request |
| Driver | Driver app | Reports each departed and arrived event. The dashboard displays those events |
| Operations | Admin dashboard | Reviews the request queue, edits a pending request, asks the client for a change, or approves the request |
| Commercial | Admin dashboard | Completes the quotation, assigns vehicles and drivers, and sends it to the client |
| Admin | Admin dashboard | Does the work of both teams, and manages configuration and roles |

## Language

These names stay fixed across the product.

- **Request.** The client’s ask for a trip, before Commercial prices it.
- **Quotation.** The priced offer created from exactly one approved request.
- **Project.** The booking created when the client approves that quotation. One project comes from one request and one quotation.
- **Booking.** The screen name for a project. Booking and project are the same record.
- **Trip.** One vehicle and one driver moving under a project.
- **Assignment.** One vehicle-plus-driver row on a quotation. Each assignment becomes one trip when the project is created.
- **Configuration.** The master data a client needs in order to request, and Commercial needs in order to assign: cities, vehicle types, vehicles, and drivers.

## Journey

```mermaid
flowchart TD
  clientSubmit[Client submits request] --> pending[Pending approval]
  pending --> edited[Operations edits in place]
  edited --> pending
  pending --> changeRequested[Change requested]
  changeRequested --> clientResubmit[Client resubmits]
  clientResubmit --> pending
  pending --> approved[Operations approves]
  approved --> draftQuote[Draft quotation created]
  draftQuote --> filled[Commercial fills price and assignments]
  filled --> sent[Sent to client]
  sent --> rejected[Client rejects]
  rejected --> filled
  sent --> clientApproved[Client approves]
  clientApproved --> project[Project created and quotation locked]
  project --> trips[Read-only trips]
  driverEvents[Driver departed or arrived events] --> trips
```

1. The client submits a request. It is stored as **Pending approval** and has no quotation yet.
2. Operations reviews it. They can correct operational fields in place, send it back to the client, or approve it. A request has no reject action.
3. A change request stores a reason and waits for the client. When the client resubmits, the request returns to **Pending approval**.
4. Approval sets the request to **Approved**, locks it, and creates one **Draft** quotation linked to that request. Commercial fills this quotation by hand. Operations does not open it.
5. Commercial enters the price and one or more vehicle-and-driver assignments, then sends the quotation. The client receives it as **Sent**.
6. If the client rejects it, Commercial keeps the reason, edits the quotation, and sends it again. If the client approves it, the quotation locks and the system creates the project.
7. Each assignment becomes one trip on that project. Drivers report departed and arrived. The dashboard shows those events and does not record them.

## Requests

Operations and Admin work the request queue. The client creates every request from the client app, so the dashboard has no create action for requests.

### Fields

| Field | Notes |
| --- | --- |
| Vehicle type | Chosen from active vehicle types |
| City | Chosen from active cities |
| Start date | When the trip starts |
| Pickup address | Free text |
| Drop-off address | Free text |
| Guest name | The passenger |
| Guest phone | The passenger’s phone |
| Linked quotation | Empty until approval, then the one quotation created from this request |
| Status | Pending approval, Change requested, or Approved |
| Change-request reason | Required when Operations sends the request back |

A request stores one vehicle type. When the guest needs more than one vehicle, Commercial adds more assignment rows on the quotation.

### Statuses

| Status | Meaning | Who moves it |
| --- | --- | --- |
| Pending approval | Waiting for Operations. Fields can be edited. | Client submission, or a client resubmit after a change request |
| Change requested | Waiting for the client. The reason is visible to the client. | Operations or Admin, from Pending approval |
| Approved | The draft quotation exists. The request is locked. | Operations or Admin, from Pending approval |

### Actions

Operations and Admin can take these actions. Update permission covers all three.

- **Edit.** Available while the status is Pending approval. They can change vehicle type, city, start date, pickup address, drop-off address, guest name, and guest phone. The status stays Pending approval.
- **Request changes.** Available from Pending approval. A reason is required. The status becomes Change requested.
- **Approve.** Available from Pending approval. The status becomes Approved, the request locks, and one draft quotation is created and linked both ways.

Approved requests stay as they were at approval. Further changes happen on the quotation, until the client approves that quotation.

## Quotations

Approving a request creates the quotation. Commercial and Admin then complete it. Commercial reads the request from the linked quotation, so the request queue stays with Operations.

### Fields

| Field | Notes |
| --- | --- |
| Quotation number | Assigned when the draft is created |
| Linked request | The one approved request |
| Client | The company that submitted the request |
| Request details | Vehicle type, city, start date, pickup, drop-off, guest name, and guest phone, copied from the request |
| Price | Required before send |
| Currency | Required before send |
| Valid until | Required before send |
| Notes | Optional |
| Assignments | One or more rows. Each row is one vehicle and one driver |
| Status | Draft, Sent, Rejected, or Approved |
| Rejection reason | Stored when the client rejects |

### Assignment rules

- Each row pairs one active vehicle with one active driver.
- The vehicle’s type matches the request’s vehicle type.
- Send stays unavailable until price, currency, valid until, and at least one complete row are filled.
- The client reviews the quotation with those assignments already on it.

### Statuses

| Status | Meaning | What can happen next |
| --- | --- | --- |
| Draft | Commercial is completing it. The client has not received it. | Commercial edits it, then sends it |
| Sent | The client is reviewing this version. The quotation is locked while they review. | The client approves or rejects it |
| Rejected | The client rejected it. The reason is kept. | Commercial edits it and sends again, which returns it to Sent |
| Approved | The client approved it. The quotation is locked and the project exists. | Staff follow the project and its trips |

Commercial and Admin can edit a quotation while it is Draft or Rejected. Update permission covers editing and sending. Sending is allowed from Draft, and again after a rejected quotation has been edited.

Client approval is the end of quotation editing. This version has no flow for changing vehicles or drivers after approval.

## Projects

Client approval creates one project from that quotation. The screen that lists projects is called **Bookings**.

### Fields

| Field | Notes |
| --- | --- |
| Project id | Shown as the booking id |
| Source request | The one request |
| Source quotation | The one approved quotation |
| Client | The company |
| Guest name and phone | Copied from the request |
| City, pickup, drop-off, start date | Copied from the request |
| Trips | One trip for each assignment row |
| Status | Derived from the trips |

### Derived status

Staff do not set project status. It follows the trip events.

| Status | Rule |
| --- | --- |
| Scheduled | No trip on the project has a departed event |
| In progress | At least one trip has departed, and the project is not completed |
| Completed | Every trip has arrived at its final destination |

Operations, Commercial, and Admin can view Bookings. The dashboard has no create, edit, or delete action on a project. The project appears when the client approves the quotation.

## Trips

Trips is a sub-item under Bookings. The list is read-only for every role, including Admin. Nobody in the dashboard logs departed or arrived. Those events come from the driver app. The later UI document will fill this list with fake events in the shape below.

### Columns

| Column | Notes |
| --- | --- |
| Project id | The booking id |
| Vehicle | From the assignment row |
| Driver | From the assignment row |
| Current destination | Where this vehicle is now |
| Next destination | Where this vehicle is going next |
| Latest action | `departed` or `arrived`. Empty until the first driver event |
| Timestamp | Time of the latest action |
| Activity | An eye icon |

At creation, current destination is the pickup address and next destination is the drop-off address.

### Activity history

The eye icon opens the history for that vehicle on that project, oldest first. Each entry has:

- Timestamp
- Action: `departed` or `arrived`
- Destination

The history grows with every new driver event. The dashboard never creates, updates, or deletes a trip or a history entry.

## Configurations

Admin manages the data clients need in order to submit a request, and the data Commercial needs in order to assign a vehicle and a driver. Four screens hold that data. A record in use on an older request, quotation, or trip keeps the name that was stored there. Admin retires a record by marking it inactive, so it disappears from new choices.

### Cities

| Field | Notes |
| --- | --- |
| Name | The city JTEX operates in |
| Status | Active or inactive. Clients can choose active cities |

### Vehicle types

| Field | Notes |
| --- | --- |
| Name | The type a client selects on a request |
| Status | Active or inactive |

Vehicle type is its own list because the request chooses a type before Commercial chooses a specific vehicle.

### Vehicles

| Field | Notes |
| --- | --- |
| Code or plate | How staff recognize the vehicle |
| Vehicle type | One of the vehicle types |
| Home city | One of the cities |
| Status | Active or inactive. Commercial can assign active vehicles whose type matches the request |

### Drivers

| Field | Notes |
| --- | --- |
| Name | The driver |
| Phone | Contact number |
| Status | Active or inactive. Commercial can assign active drivers |

## Roles

Admin controls a matrix of role, screen, and action. The actions are view, create, update, and delete. The three roles below are the starting set. Admin can change what each role is allowed to do.

Overview, Bookings, and Trips are view-only screens. Trip write actions are never granted. Clients create requests, so the request screen has no create action in this version. Approval creates the quotation, so the quotation screen has no create action in this version. Delete is not part of the request, quotation, or project flow. On configuration screens, delete is available to Admin.

Update on Requests means edit, request changes, and approve. Update on Quotations means edit and send.

### Seed access

| Screen | Operations | Commercial | Admin |
| --- | --- | --- | --- |
| Overview | View | View | View |
| Requests | View, update | — | View, update |
| Quotations | — | View, update | View, update |
| Bookings | View | View | View |
| Trips | View | View | View |
| Cities | — | — | View, create, update, delete |
| Vehicle types | — | — | View, create, update, delete |
| Vehicles | — | — | View, create, update, delete |
| Drivers | — | — | View, create, update, delete |
| Roles | — | — | View, create, update, delete |

An em dash means that role has no access to that screen.

## Overview

Every role can open Overview. The cards and charts on it include only the screens that role can view. Operations sees request, project, and trip numbers. Commercial sees quotation, project, and trip numbers. Admin sees all of them.

### Cards

| Card | Meaning | Visible to |
| --- | --- | --- |
| Pending requests | Requests in Pending approval | Operations, Admin |
| Change requests | Requests in Change requested | Operations, Admin |
| Quotations waiting on the client | Quotations in Sent | Commercial, Admin |
| Active projects | Projects in Scheduled or In progress | Operations, Commercial, Admin |
| Trips currently departed | Trips whose latest action is departed | Operations, Commercial, Admin |

### Charts

| Chart | What it shows | Visible to |
| --- | --- | --- |
| Requests by status | Count of requests in each request status | Operations, Admin |
| Quotations by status | Count of quotations in each quotation status | Commercial, Admin |
| By city | Volume of requests split by city | Operations, Admin |
| Departed and arrived over time | Count of those trip events across time | Operations, Commercial, Admin |

This document names the measures only. Placement, chart type, and visual styling belong in the UI document.

## Assumptions

These choices close gaps in the original brief. Change any of them here before the UI document treats them as fixed.

- Operations does not open Quotations. The line that Operations “only has bookings and its submenus” is treated as the request queue plus live tracking on Bookings and Trips.
- Commercial does not open the request queue. They see the request through the linked quotation.
- Drivers and vehicles are assigned before the client reviews the quotation.
- A request stores one vehicle type. Multiple vehicles are added as assignment rows on that one quotation.
- Delete is not part of the request, quotation, or project flow. Admin can delete configuration records, and can grant that delete permission to other roles later.

## Out of scope

- Client web app and client mobile app
- Driver app, other than the departed and arrived events the dashboard displays
- Payments and invoices
- Screen layout, visual design, and interaction details
- Sample rows and fake datasets

The next document covers the admin UI and the fake data used to implement it.
